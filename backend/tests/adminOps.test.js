'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const { EventEmitter } = require('node:events');
const mongoose = require('mongoose');
const desk = require('../routes/storeDeskRoutes');
const orders = require('../routes/orderRoutes');
const Order = require('../models/Order');
const Product = require('../models/Product');
const { cleanSettings } = require('../routes/settingsRoutes');
const { publicSettings, defaults, merge } = require('../utils/settings');

// Exercise the route's real handler. Shared session authentication has its own HTTP suite.
async function invoke(router, path, method, req) {
  const route = router.stack.find(layer => layer.route?.path === path && layer.route.methods[method]).route;
  const res = { statusCode:200, status(code){ this.statusCode=code; return this; }, json(value){ this.body=value; } };
  await route.stack.at(-1).handle(req,res,err => { throw err; });
  return res;
}

test('an enquiry can be submitted, listed and closed; the activity entry excludes customer content', async t => {
  const enquiry = mongoose.model('StoreEnquiry'), activity = mongoose.model('StoreActivity'), rows = [], log = [];
  t.mock.method(enquiry,'create',async data => rows.push({...data,_id:'id1',status:'New'}));
  t.mock.method(enquiry,'find',() => ({sort:()=>({lean:async()=>rows})}));
  t.mock.method(enquiry,'findByIdAndUpdate',(id,update) => ({lean:async()=>Object.assign(rows.find(r=>r._id===id),update)}));
  t.mock.method(activity,'create',async data => log.push(data));
  assert.equal((await invoke(desk.router,'/enquiries','post',{body:{}})).statusCode,400);
  const body = {name:'Buyer',email:'test@example.com',type:'Bulk order',message:'Ten packs please'};
  assert.equal((await invoke(desk.router,'/enquiries','post',{body})).statusCode,201);
  assert.equal((await invoke(desk.router,'/enquiries','get',{})).body.data[0].status,'New');
  assert.equal((await invoke(desk.router,'/enquiries/:id','patch',{params:{id:'id1'},body:{status:'Closed'}})).body.data.status,'Closed');
  const res = Object.assign(new EventEmitter(),{statusCode:200});
  desk.recordAdminChange({path:'/desk/enquiries/id1',method:'PATCH',user:{role:'admin',name:'Owner'},body},res,()=>{}); res.emit('finish');
  assert.equal(log.length,1); assert.equal(log[0].actor,'Owner'); assert.ok(!JSON.stringify(log).includes(body.email));
});

test('the homepage, storefront pages and courier preferences survive validation and public settings filtering', () => {
  const clean = cleanSettings({website:{seoTitle:'Farm shop',faq:[{question:'Shipping?',answer:'From the farm'}],menu:[{label:'News',href:'news.html'}]},
    homepage:{showMill:false,featuredStory:'u-harvest'},shipping:{bookingMode:'manual',pickupLocation:'Harvest shed'}});
  const saved=merge(defaults(),clean),pub=publicSettings(saved);
  assert.equal(pub.website.seoTitle,'Farm shop'); assert.equal(pub.website.faq[0].answer,'From the farm');
  assert.equal(pub.website.menu[0].href,'news.html'); assert.equal(pub.homepage.showMill,false);
  assert.equal(saved.shipping.pickupLocation,'Harvest shed'); assert.equal(pub.shipping.pickupLocation,undefined);
});

test('cancelling an order restores its pack stock once, in the same transaction as its status change', async t => {
  const id='000000000000000000000001', user='customer';
  const order = {_id:id,user,orderStatus:'Packed',isPaid:true,items:[{product:id,sku:'RICE',quantity:2}]};
  const session={},ops=[];
  t.mock.method(Order.db,'transaction',async work => work(session));
  t.mock.method(Order,'findById',async () => ({...order}));
  t.mock.method(Order,'findOneAndUpdate',async (q,u,opts) => {
    assert.equal(opts.session,session); assert.equal(q.orderStatus,'Packed');
    return Object.assign(order,u);
  });
  t.mock.method(Product,'updateOne',async (_q,u,opts) => {assert.equal(opts.session,session); ops.push(u.$inc['sizes.$.stock']);});
  const request={params:{id},user:{id:user,role:'customer'},body:{reason:'Changed quantity'}};
  assert.equal((await invoke(orders,'/:id/cancel','put',request)).body.data.orderStatus,'Cancelled');
  assert.equal((await invoke(orders,'/:id/cancel','put',request)).statusCode,400);
  assert.deepEqual(ops,[2]);
});

test('the admin list names who can open the panel, marks the server-set owner and carries no secrets', async t => {
  const users = require('../routes/userRoutes'), User = require('../models/User');
  const before = process.env.ADMIN_EMAIL; process.env.ADMIN_EMAIL = ' Owner@Example.com ';
  t.after(() => { if (before === undefined) delete process.env.ADMIN_EMAIL; else process.env.ADMIN_EMAIL = before; });
  let fields = '';
  t.mock.method(User, 'find', query => { assert.deepEqual(query, { role: 'admin' }); return { select: s => { fields = s; return { sort: () => ({ lean: async () => [{ _id: '1', email: 'owner@example.com' }, { _id: '2', email: 'helper@example.com' }] }) }; } }; });
  const res = await invoke(users, '/admins', 'get', {});
  assert.deepEqual(res.body.data.map(a => a.setOnServer), [true, false]);
  assert.ok(!/password|token|hash/i.test(fields));
});

test('an admin cannot remove their own access, and giving or removing access is logged as such', async t => {
  const users = require('../routes/userRoutes'), log = [];
  assert.equal((await invoke(users, '/:id/role', 'put', { params: { id: 'me' }, user: { id: 'me' }, body: { role: 'customer' } })).statusCode, 400);
  t.mock.method(mongoose.model('StoreActivity'), 'create', async data => log.push(data));
  const res = Object.assign(new EventEmitter(), { statusCode: 200 });
  desk.recordAdminChange({ path: '/users/000000000000000000000001/role', method: 'PUT', user: { role: 'admin', name: 'Owner' }, body: { role: 'admin' } }, res, () => {}); res.emit('finish');
  assert.equal(log[0].action, 'Admin access changed');
});
