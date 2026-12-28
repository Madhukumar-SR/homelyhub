import test from 'node:test';import assert from 'node:assert/strict';import {nightsBetween,quote,overlaps,dateOnly} from '../lib/booking.js';import {properties} from '../lib/properties.js';
const today='2027-01-01';
test('checkout is exclusive',()=>assert.deepEqual(nightsBetween('2027-01-10','2027-01-13',today),['2027-01-10','2027-01-11','2027-01-12']));
test('invalid and reversed dates',()=>{assert.throws(()=>dateOnly('2027-02-30'));assert.throws(()=>nightsBetween('2027-01-10','2027-01-09',today));assert.throws(()=>nightsBetween('2026-01-01','2026-01-03',today))});
test('server calculates price and capacity',()=>{assert.equal(quote(properties[0],'2027-01-10','2027-01-13',2,today).total,9600);assert.throws(()=>quote(properties[0],'2027-01-10','2027-01-13',3,today))});
test('overlap and adjacent stays',()=>{assert.equal(overlaps(['2027-01-10'],['2027-01-10']),true);assert.equal(overlaps(['2027-01-10'],['2027-01-11']),false)});
