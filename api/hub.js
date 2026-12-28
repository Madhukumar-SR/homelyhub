import express from 'express';
import mongoose from 'mongoose';
import {randomBytes} from 'node:crypto';
import {properties} from '../lib/properties.js';
import {quote,nightsBetween} from '../lib/booking.js';
const app=express();app.disable('x-powered-by');app.use(express.json({limit:'8kb'}));
const bookingSchema=new mongoose.Schema({code:{type:String,required:true},start:String,end:String,guests:Number,nights:Number,total:Number,createdAt:Date},{_id:false});
const calendarSchema=new mongoose.Schema({_id:String,nights:{type:[String],default:[]},bookings:{type:[bookingSchema],default:[]}},{versionKey:false});
const Calendar=mongoose.models.Calendar||mongoose.model('Calendar',calendarSchema);let pending;
async function connect(){if(!process.env.MONGODB_URI)throw Error('Database not configured');if(mongoose.connection.readyState===1)return;pending??=mongoose.connect(process.env.MONGODB_URI,{serverSelectionTimeoutMS:5000,maxPoolSize:5}).catch(e=>{pending=null;throw e});await pending;}
app.use(async(req,res)=>{res.set('Cache-Control','no-store');const action=req.query.action;try{
 if(req.method==='GET'&&action==='properties'){return res.json({properties,bookingEnabled:!!process.env.MONGODB_URI});}
 if(req.method==='GET'&&action==='availability'){const property=properties.find(p=>p.id===req.query.property);if(!property)return res.status(404).json({error:'Property not found.'});let dates;try{dates=nightsBetween(req.query.start,req.query.end)}catch(e){return res.status(400).json({error:e.message})}await connect();const cal=await Calendar.findById(property.id).select('nights').lean();return res.json({available:!dates.some(d=>cal?.nights?.includes(d))});}
 if(req.method==='POST'&&action==='book'){const {propertyId,start,end,guests}=req.body??{};const property=properties.find(p=>p.id===propertyId);let q;try{q=quote(property,start,end,guests)}catch(e){return res.status(400).json({error:e.message})}await connect();try{await Calendar.updateOne({_id:property.id},{$setOnInsert:{nights:[],bookings:[]}},{upsert:true});}catch(e){if(e.code!==11000)throw e;}const booking={code:randomBytes(24).toString('hex'),start,end,guests,nights:q.nights,total:q.total,createdAt:new Date()};const updated=await Calendar.updateOne({_id:property.id,nights:{$nin:q.dates}},{$push:{nights:{$each:q.dates},bookings:booking}});if(!updated.modifiedCount)return res.status(409).json({error:'Those dates are no longer available.'});return res.status(201).json({booking:{...booking,property:property.name,city:property.city}});}
 if(req.method==='POST'&&action==='receipt'){const code=req.body?.code;if(typeof code!=='string'||!/^[a-f0-9]{48}$/.test(code))return res.status(400).json({error:'Enter a valid receipt code.'});await connect();const cal=await Calendar.findOne({'bookings.code':code},{'bookings.$':1}).lean();if(!cal)return res.status(404).json({error:'Receipt not found.'});const property=properties.find(p=>p.id===cal._id);return res.json({booking:{...cal.bookings[0],property:property?.name,city:property?.city}});}
 return res.status(404).json({error:'Unknown endpoint.'});
}catch(e){console.error('HomelyHub API error',e.name);return res.status(503).json({error:'Reservations are currently unavailable. Check database configuration.'});}});
app.use((err,req,res,next)=>res.status(400).json({error:'Invalid request body.'}));
export default app;
