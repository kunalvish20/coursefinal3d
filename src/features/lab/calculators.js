
export const money = n => new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:2}).format(Number.isFinite(n)?n:0);
export const validNumber = (n,min=0,max=1e9)=>Number.isFinite(Number(n))&&Number(n)>=min&&Number(n)<=max;
export function calculatePrintCost(x){
 const fields=['filamentCostPerKg','filamentGrams','printHours','printerWatts','electricityRate','machinePerHour','labourHours','labourRate','components','packaging','overheads','wastage','quantity','sellingPrice','marketplaceFee','shipping'];
 if(fields.some(k=>!validNumber(x[k])) || Number(x.quantity)<1 || Number(x.wastage)>500 || Number(x.marketplaceFee)>=100)throw Error('Enter valid non-negative values. Quantity must be at least 1, wastage at most 500% and fee below 100%.');
 const qty=Number(x.quantity), material=Number(x.filamentCostPerKg)*Number(x.filamentGrams)/1000;
 const waste=material*Number(x.wastage)/100, power=(Number(x.printerWatts)/1000)*Number(x.printHours)*Number(x.electricityRate);
 const machine=Number(x.machinePerHour)*Number(x.printHours),labour=Number(x.labourHours)*Number(x.labourRate);
 const perUnit=material+waste+power+machine+labour+Number(x.components)+Number(x.packaging)+Number(x.overheads);
 const revenue=Number(x.sellingPrice)*qty,fees=revenue*Number(x.marketplaceFee)/100, shipping=Number(x.shipping);
 const profit=revenue-fees-shipping-perUnit*qty;
 return {perUnit,material,waste,power,machine,labour,total:perUnit*qty,revenue,fees,shipping,profit,margin:revenue?profit/revenue*100:0,breakEvenPrice:qty?((perUnit*qty+shipping)/(qty*(1-Number(x.marketplaceFee)/100))):0}
}
export function businessMetrics({investment=0,fixedMonthly=0,price=0,variable=0,orders=0,months=12}){
 const revenue=Number(price)*Number(orders),contribution=Number(price)-Number(variable);
 const profit=revenue-Number(orders)*Number(variable)-Number(fixedMonthly);
 const breakEven=contribution>0?Math.ceil(Number(fixedMonthly)/contribution):null;
 const payback=profit>0?Number(investment)/profit:null;
 const roi=Number(investment)>0?((profit*Number(months)-Number(investment))/Number(investment))*100:null;
 return {revenue,profit,breakEven,payback,roi,contribution}
}
export const COST_DEFAULTS={filamentCostPerKg:1250,filamentGrams:70,printHours:4,printerWatts:120,electricityRate:8,machinePerHour:15,labourHours:.3,labourRate:150,components:10,packaging:15,overheads:5,wastage:5,quantity:10,sellingPrice:350,marketplaceFee:2,shipping:80};
export const COST_FIELDS=[
 ['filamentCostPerKg','Filament cost / kg (₹)'],['filamentGrams','Filament per unit (g)'],['printHours','Print hours / unit'],['printerWatts','Printer power (W)'],['electricityRate','Electricity (₹/kWh)'],
 ['machinePerHour','Machine depreciation (₹/hour)'],['labourHours','Labour hours'],['labourRate','Labour (₹/hour)'],['components','Components per unit (₹)'],
 ['packaging','Packaging per unit (₹)'],['overheads','Other overhead / unit (₹)'],['wastage','Wastage (%)'],['quantity','Batch quantity'],
 ['sellingPrice','Selling price / unit (₹)'],['marketplaceFee','Marketplace fee (%)'],['shipping','Shipping per batch (₹)']
];
