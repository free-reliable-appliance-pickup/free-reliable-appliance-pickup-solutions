(function(){
'use strict';
function findField(form,names){for(const name of names){const el=form.querySelector('[name="'+name+'"]')||form.querySelector('#'+name);if(el)return el;}return null;}
function gaEvent(name,params){if(typeof window.gtag==='function')window.gtag('event',name,params);}

/* Confirm only after Formspree accepts the existing pickup request. */
function pickupConfirmationCopy(form){
 const source=findField(form,['source_page'])?.value;
 if(/^(?:stockton-(?:appliance|washer-dryer|refrigerator|stove-oven)|san-joaquin-county-appliance|modesto-(?:appliance|washer-dryer))-pickup$/.test(String(source||''))){
  return 'Our team will review your request and check available local pickup coverage. Our goal is to contact you within two hours during service hours (8 AM–8 PM daily). If you have not heard from us, call or text 310-774-4304. Pickup is not confirmed until your request is reviewed. Nuestra meta es contactarte en un plazo de dos horas durante el horario de servicio.';
 }
 const status=findField(form,['Routing Market Status'])?.value;
 const partner=findField(form,['Routing Partner ID'])?.value;
 const covered=status==='direct'||(status==='partner-supported'&&Boolean(partner));
 return covered
 ? 'Our team will review your request and coordinate with available local pickup providers. Responses may come quickly, but timing can vary. Please allow up to two hours during business hours (8 AM–8 PM local time) for an initial response. Keep your phone available so we can contact you and discuss your pickup.'
 : 'Our team will review your request and check available local pickup coverage. Keep your phone available so we can contact you and discuss your pickup. Response time depends on local provider availability.';
}
function wirePickupConfirmation(){
 if(typeof fetch!=='function'||typeof FormData!=='function')return;
 document.addEventListener('submit',async function(event){
 const form=event.target;
 if(!form||!form.matches||!form.matches('form[action="https://formspree.io/f/mvzeapzd"]')||String(form.method).toLowerCase()!=='post'||event.defaultPrevented)return;
 if(!findField(form,['phone','Phone'])||!findField(form,['appliance','appliances','Appliance','Appliances','Appliance Type']))return;
 if(form.dataset.customerRoutingWired==='1'&&form.dataset.customerRoutingQualified!=='1')return;
 event.preventDefault();
 if(form.dataset.pickupConfirmationPending==='1'||form.dataset.pickupConfirmationAccepted==='1')return;
 form.dataset.pickupConfirmationPending='1';
 const panel=document.createElement('div');
 panel.className='site-pickup-confirmation';
 panel.setAttribute('role','status');
 panel.setAttribute('aria-live','polite');
 panel.setAttribute('tabindex','-1');
 panel.style.cssText='padding:18px;margin:16px 0;border:1px solid #c9dacf;border-radius:12px;background:#f8fcf9;color:#163b32';
 const existing=form.parentNode.querySelector('.site-pickup-confirmation');
 if(existing)existing.remove();
 form.insertAdjacentElement('afterend',panel);
 panel.textContent='Sending your pickup request…';
 const buttons=Array.from(form.querySelectorAll('button[type="submit"],input[type="submit"],button:not([type])')).filter(b=>!b.disabled);
 let accepted=false;
 try{
 // Let all synchronous submit listeners attach routing/source data first.
 await Promise.resolve();
 const body=new FormData(form);
 const submitter=event.submitter;
 if(submitter&&submitter.name&&!submitter.disabled)body.append(submitter.name,submitter.value);
 buttons.forEach(b=>b.disabled=true);
 const copy=pickupConfirmationCopy(form);
 const response=await fetch(form.action,{method:'POST',body,headers:{Accept:'application/json'}});
 if(!response.ok)throw new Error('Submission not confirmed');
 const result=await response.json();
 if(!result||result.ok!==true)throw new Error('Submission not confirmed');
 accepted=true;
 form.dataset.pickupConfirmationAccepted='1';
 panel.textContent='';
 const title=document.createElement('h3');
 title.textContent='Thank you! Your appliance pickup request has been received.';
 const message=document.createElement('p');
 message.textContent=copy;
 panel.append(title,message);
 form.hidden=true;
 panel.focus();
 gaEvent('pickup_form_confirmed',{form_id:form.id||'pickup_form',transport_type:'beacon'});
 }catch(error){
 panel.textContent='We could not confirm that your request was received. Your details are still in the form. Please check your connection or contact our pickup team before submitting again.';
 panel.setAttribute('role','alert');
 panel.focus();
 }finally{
 delete form.dataset.pickupConfirmationPending;
 if(!accepted)buttons.forEach(b=>b.disabled=false);
 }
 });
}

if(!window.__pickupConfirmationWired){window.__pickupConfirmationWired=true;wirePickupConfirmation();}
})();
