/* Optional quote-interest field for first-party pickup requests. An empty choice
   is NOT consent to a paid quote. No price, payment, or booking occurs here. */
(function(){
  'use strict';
  const api=window.FreeReliableCustomerRouting;
  if(!api)return;
function simplifySouthernArizonaIntake(){
const path=(location.pathname||'/').slice(api.siteBase().length-1).replace(/\/?$/,'/');
if(!/^\/(?:tucson|oro-valley|marana|sahuarita|green-valley|vail|catalina|south-tucson|flowing-wells|casas-adobes|tanque-verde|nogales|rio-rico|pima-county)-az-(?:appliance|washer-dryer|refrigerator|freezer|stove-oven)-pickup\/$/.test(path))return;
document.querySelectorAll('form[action*="formspree.io"]').forEach(form=>{
if(!api.isCustomerPickupForm(form))return;
const access=form.querySelector('input[name="access"]');
const accessLabel=access&&access.closest('label');
if(accessLabel&&accessLabel.textContent.trim()==='Loading access, stairs, parking and carry distance'&&form.querySelector('[name="floor"][required]')&&form.querySelector('[name="stairs"][required]'))accessLabel.remove();
const paid=form.querySelector('select[name="paid_option"]');
const label=paid&&paid.closest('label');
if(!label||!label.textContent.trim().startsWith('Optional paid removal quote only if free pickup is unavailable'))return;
const current=paid.value;
label.firstChild.textContent='If free pickup is unavailable, would you consider paying a pickup fee? (Optional)';
paid.textContent='';
[['','Select (optional)'],['quote_only','Yes'],['free_only','No']].forEach(([value,title])=>{const option=document.createElement('option');option.value=value;option.textContent=title;paid.appendChild(option);});
paid.value=['quote_only','free_only'].includes(current)?current:'';
});
}
  simplifySouthernArizonaIntake();
  // Only the audited Arizona paths from the AZ coverage manifest; never other states.
  const metroPaths = new Set(["/mesa-az-refrigerator-pickup/","/mesa-az-freezer-pickup/","/chandler-az-refrigerator-pickup/","/chandler-az-freezer-pickup/","/gilbert-az-refrigerator-pickup/","/gilbert-az-freezer-pickup/","/tempe-az-refrigerator-pickup/","/tempe-az-freezer-pickup/","/scottsdale-az-refrigerator-pickup/","/scottsdale-az-freezer-pickup/","/glendale-az-refrigerator-pickup/","/glendale-az-stove-oven-pickup/","/glendale-az-freezer-pickup/","/peoria-az-refrigerator-pickup/","/peoria-az-stove-oven-pickup/","/peoria-az-freezer-pickup/","/surprise-az-refrigerator-pickup/","/surprise-az-stove-oven-pickup/","/surprise-az-freezer-pickup/","/goodyear-az-refrigerator-pickup/","/goodyear-az-stove-oven-pickup/","/goodyear-az-freezer-pickup/","/avondale-az-refrigerator-pickup/","/avondale-az-stove-oven-pickup/","/avondale-az-freezer-pickup/","/buckeye-az-refrigerator-pickup/","/buckeye-az-stove-oven-pickup/","/buckeye-az-freezer-pickup/","/queen-creek-az-refrigerator-pickup/","/queen-creek-az-stove-oven-pickup/","/queen-creek-az-freezer-pickup/","/apache-junction-az-refrigerator-pickup/","/apache-junction-az-stove-oven-pickup/","/apache-junction-az-freezer-pickup/","/san-tan-valley-az-appliance-pickup/","/san-tan-valley-az-washer-dryer-pickup/","/san-tan-valley-az-refrigerator-pickup/","/san-tan-valley-az-stove-oven-pickup/","/san-tan-valley-az-freezer-pickup/","/fountain-hills-az-appliance-pickup/","/fountain-hills-az-washer-dryer-pickup/","/fountain-hills-az-refrigerator-pickup/","/fountain-hills-az-stove-oven-pickup/","/fountain-hills-az-freezer-pickup/","/paradise-valley-az-appliance-pickup/","/paradise-valley-az-washer-dryer-pickup/","/paradise-valley-az-refrigerator-pickup/","/paradise-valley-az-stove-oven-pickup/","/paradise-valley-az-freezer-pickup/","/el-mirage-az-refrigerator-pickup/","/el-mirage-az-stove-oven-pickup/","/el-mirage-az-freezer-pickup/","/tolleson-az-appliance-pickup/","/tolleson-az-washer-dryer-pickup/","/tolleson-az-refrigerator-pickup/","/tolleson-az-stove-oven-pickup/","/tolleson-az-freezer-pickup/","/litchfield-park-az-appliance-pickup/","/litchfield-park-az-washer-dryer-pickup/","/litchfield-park-az-refrigerator-pickup/","/litchfield-park-az-stove-oven-pickup/","/litchfield-park-az-freezer-pickup/","/sun-city-az-appliance-pickup/","/sun-city-az-washer-dryer-pickup/","/sun-city-az-refrigerator-pickup/","/sun-city-az-stove-oven-pickup/","/sun-city-az-freezer-pickup/","/sun-city-west-az-appliance-pickup/","/sun-city-west-az-washer-dryer-pickup/","/sun-city-west-az-refrigerator-pickup/","/sun-city-west-az-stove-oven-pickup/","/sun-city-west-az-freezer-pickup/","/anthem-az-appliance-pickup/","/anthem-az-washer-dryer-pickup/","/anthem-az-refrigerator-pickup/","/anthem-az-stove-oven-pickup/","/anthem-az-freezer-pickup/","/carefree-az-appliance-pickup/","/carefree-az-washer-dryer-pickup/","/carefree-az-refrigerator-pickup/","/carefree-az-stove-oven-pickup/","/carefree-az-freezer-pickup/","/cave-creek-az-appliance-pickup/","/cave-creek-az-washer-dryer-pickup/","/cave-creek-az-refrigerator-pickup/","/cave-creek-az-stove-oven-pickup/","/cave-creek-az-freezer-pickup/","/wickenburg-az-appliance-pickup/","/wickenburg-az-washer-dryer-pickup/","/wickenburg-az-refrigerator-pickup/","/wickenburg-az-stove-oven-pickup/","/wickenburg-az-freezer-pickup/","/maricopa-az-appliance-pickup/","/maricopa-az-washer-dryer-pickup/","/maricopa-az-refrigerator-pickup/","/maricopa-az-stove-oven-pickup/","/maricopa-az-freezer-pickup/","/casa-grande-az-appliance-pickup/","/casa-grande-az-washer-dryer-pickup/","/casa-grande-az-refrigerator-pickup/","/casa-grande-az-stove-oven-pickup/","/casa-grande-az-freezer-pickup/","/florence-az-appliance-pickup/","/florence-az-washer-dryer-pickup/","/florence-az-refrigerator-pickup/","/florence-az-stove-oven-pickup/","/florence-az-freezer-pickup/","/coolidge-az-appliance-pickup/","/coolidge-az-washer-dryer-pickup/","/coolidge-az-refrigerator-pickup/","/coolidge-az-stove-oven-pickup/","/coolidge-az-freezer-pickup/","/gold-canyon-az-appliance-pickup/","/gold-canyon-az-washer-dryer-pickup/","/gold-canyon-az-refrigerator-pickup/","/gold-canyon-az-stove-oven-pickup/","/gold-canyon-az-freezer-pickup/","/guadalupe-az-refrigerator-pickup/","/guadalupe-az-stove-oven-pickup/","/guadalupe-az-freezer-pickup/","/phoenix-appliance-pickup/","/phoenix-washer-dryer-pickup/","/phoenix-refrigerator-pickup/","/phoenix-stove-oven-pickup/","/phoenix-freezer-pickup/","/mesa-appliance-pickup/","/mesa-washer-dryer-pickup/","/mesa-stove-oven-pickup/","/chandler-appliance-pickup/","/chandler-washer-dryer-pickup/","/chandler-stove-oven-pickup/","/gilbert-appliance-pickup/","/gilbert-washer-dryer-pickup/","/gilbert-stove-oven-pickup/","/tempe-appliance-pickup/","/tempe-washer-dryer-pickup/","/tempe-stove-oven-pickup/","/scottsdale-appliance-pickup/","/scottsdale-washer-dryer-pickup/","/scottsdale-stove-oven-pickup/","/glendale-az-appliance-pickup/","/glendale-az-washer-dryer-pickup/","/peoria-az-appliance-pickup/","/peoria-az-washer-dryer-pickup/","/surprise-appliance-pickup/","/surprise-washer-dryer-pickup/","/goodyear-appliance-pickup/","/goodyear-washer-dryer-pickup/","/avondale-appliance-pickup/","/avondale-washer-dryer-pickup/","/buckeye-appliance-pickup/","/buckeye-washer-dryer-pickup/","/queen-creek-appliance-pickup/","/queen-creek-washer-dryer-pickup/","/apache-junction-appliance-pickup/","/apache-junction-washer-dryer-pickup/","/el-mirage-az-appliance-pickup/","/el-mirage-az-washer-dryer-pickup/","/guadalupe-az-appliance-pickup/","/guadalupe-az-washer-dryer-pickup/"]);
  const metroPath = (location.pathname||'/').slice(api.siteBase().length-1).replace(/\/?$/,'/');
  // Preserve the active Phoenix city/metro navigation experiment; these forms are a separate release.
  const phoenixMetro = metroPaths.has(metroPath) && !['/phoenix-appliance-pickup/','/phoenix-washer-dryer-pickup/'].includes(metroPath);
  const simpleQuestion = 'If free pickup is unavailable, would you consider paying a pickup fee? (Optional)';
  if (phoenixMetro) document.querySelectorAll('form[action*="formspree.io"]').forEach(form=>{
    if(!api.isCustomerPickupForm(form))return;
    const access=form.querySelector('input[name="access"]');
    const accessLabel=access&&access.closest('label');
    if(accessLabel&&accessLabel.textContent.trim()==='Loading access, stairs, parking and carry distance'&&form.querySelector('[name="floor"][required]')&&form.querySelector('[name="stairs"][required]'))accessLabel.remove();
    const paid=form.querySelector('select[name="paid_option"],select[name="paid_removal_preference"]');
    const label=paid&&paid.closest('label');
    if(!label||!label.firstChild||label.firstChild.nodeType!==3||paid.required)return;
    const values=Array.from(paid.options,o=>o.value);
    const yes=values.includes('quote_only')?'quote_only':values.includes('quote_ok')?'quote_ok':null;
    if(!yes||!values.includes('free_only')||values.some(v=>v!==''&&v!==yes&&v!=='free_only'))return;
    const current=paid.value;
    label.firstChild.textContent=simpleQuestion;
    paid.textContent='';
    [['','Select (optional)'],[yes,'Yes'],['free_only','No']].forEach(([value,title])=>{const option=document.createElement('option');option.value=value;option.textContent=title;paid.appendChild(option);});
    paid.value=[yes,'free_only'].includes(current)?current:'';
  });

  document.querySelectorAll('form[action*="formspree.io"]').forEach(form=>{
    if(!api.isCustomerPickupForm(form)||(form.querySelector('[name="paid_removal_preference"]')||form.querySelector('[name="paid_option"]')))return;
    const submit=form.querySelector('button[type="submit"],input[type="submit"]');
    if(!submit||!submit.parentNode)return;
    const holder=document.createElement('div');
    holder.className='site-paid-removal-choice';
    holder.style.cssText='display:block;width:100%;box-sizing:border-box;margin:16px 0;padding:14px;border:1px solid #cbded2;border-radius:10px;background:#f6fbf7;color:#17324a;clear:both';
    const label=document.createElement('label');
    label.style.cssText='display:block;font-weight:700;margin-bottom:6px';
    label.textContent=phoenixMetro?simpleQuestion:'If free pickup is unavailable, would you consider a paid removal quote?';
    const select=document.createElement('select');
    select.name='paid_removal_preference';
    select.style.cssText='display:block;box-sizing:border-box;width:100%;max-width:100%;padding:12px;margin-top:8px;border:1px solid #a5b7ac;border-radius:7px;font:inherit;background:#fff;color:#17324a';
    (phoenixMetro?[['','Select (optional)'],['quote_ok','Yes'],['free_only','No']]:[['','Please choose an option'],['free_only','Free pickup only — do not offer paid removal'],['quote_ok','Yes — I am open to reviewing a paid removal quote']]).forEach(([value,title])=>{
      const option=document.createElement('option');option.value=value;option.textContent=title;select.appendChild(option);
    });
    label.appendChild(select);
    const note=document.createElement('p');
    note.style.cssText='font-size:14px;line-height:1.5;margin:8px 0 0';
    note.textContent='Free pickup is reviewed first. Upstairs, two-person, difficult-access or nonqualifying appliance removal may require a separate quote. No charge or booking without your approval.';
    holder.appendChild(label);holder.appendChild(note);submit.parentNode.insertBefore(holder,submit);
  });
  // Existing deferred form enhancement: keep the core routing script within its performance budget.
function fieldLabel(field){return (field.labels&&field.labels[0])||(field.closest&&field.closest('label'));}
function replaceLabel(label,value){
if(!label)return;
const textNode=Array.from(label.childNodes||[]).find(node=>node.nodeType===3&&node.textContent.trim());
if(textNode)textNode.textContent=value;
else if(!label.querySelector('input,textarea,select'))label.textContent=value;
}

document.querySelectorAll('form[action*="formspree.io"]').forEach(form=>{
const details=form.querySelector('[name="condition_details"]');
if(!details||!form.querySelector('select[name="condition"]'))return;
replaceLabel(fieldLabel(details),"Please explain if there's any problem with the appliance.");
details.placeholder='Example: washing machine works but makes a loud noise.';
// Ask about appliance problems only in condition_details. Remove redundant
// quantity/brand/model questions, while preserving necessary pickup access notes.
function removePrompt(field,label){
if(label.contains(field)){label.remove();return;}
const wrapper=field.parentElement;
if(wrapper&&wrapper===label.parentElement&&wrapper.classList.contains('field')&&wrapper.children.length===2){wrapper.remove();return;}
field.remove();
label.remove();
}
for(const name of ['appliance_details','message']){
const field=form.querySelector('textarea[name="'+name+'"]');
if(!field)continue;
const label=fieldLabel(field);
if(!label)continue;
const prompt=label.textContent+' '+field.placeholder;
if(!/appliance details|appliance condition|working condition|what works|whether it works|repair|problems?|damage|\bcondition\b|\bissues?\b|\bquantity\b|\bbrand\b|\bmodel\b/i.test(prompt))continue;
const access=/access|stairs|parking|elevator|gates?|doors?|removal details|carry distance/i.test(prompt);
const specificAccess=/access|parking|gates?|doors?|carry distance/i.test(prompt);
const separateAccess=Boolean(form.querySelector('[name="floor"],[name="location"]')&&form.querySelector('[name="stairs"]'));
const hasAccessNotes=Boolean(form.querySelector('input[name="access"],textarea[name="access"],[name="access_notes"],[name="access_details"]'));
if(!access||(separateAccess&&(hasAccessNotes||!specificAccess))){
removePrompt(field,label);
continue;
}
const needsAccess=access&&field.required&&!separateAccess;
replaceLabel(label,needsAccess?'Pickup access details (required)':'Pickup access notes (optional)');
field.placeholder='Describe any gates, narrow doors, parking or other pickup access restrictions.';
field.required=needsAccess;
field.setAttribute('aria-required',String(needsAccess));
}
for(const name of ['brand_model','brand','model','quantity','appliance_quantity']){
const field=form.querySelector('input[name="'+name+'"],select[name="'+name+'"],textarea[name="'+name+'"]');
if(!field)continue;
const label=fieldLabel(field);
if(label)removePrompt(field,label);
}

form.dataset.applianceIntakeSimplified='1';
});
// Load the optional post-submit confirmation only in the browser.
if(document.head&&typeof document.head.appendChild==='function'&&!document.querySelector('script[data-pickup-confirmation]')){
const script=document.createElement('script');script.src=api.siteBase()+'assets/pickup-confirmation.js';script.async=true;script.dataset.pickupConfirmation='1';document.head.appendChild(script);
}
})();
