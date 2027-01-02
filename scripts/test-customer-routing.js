const fs=require('fs');

const routing=JSON.parse(fs.readFileSync('data/market-routing.json','utf8'));
const cities=JSON.parse(fs.readFileSync('data/cities.json','utf8'));

global.location={hostname:'freereliableappliancepickup.com',pathname:'/'};
global.document={
  addEventListener:()=>{},
  querySelectorAll:()=>[],
  querySelector:(selector)=>selector==='script[data-premium-sharp-hero]'?{}:null
};
global.window={};
global.fetch=async function(url){
  if(String(url).includes('market-routing.json')) return {ok:true,json:async()=>routing};
  if(String(url).includes('cities.json')) return {ok:true,json:async()=>cities};
  return {ok:false,json:async()=>({})};
};

const source=fs.readFileSync('assets/customer-routing.js','utf8');
eval(source);

function assertEqual(actual,expected,label){
  if(actual!==expected){
    throw new Error(`${label}: expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
  }
}

async function main(){
  const api=window.FreeReliableCustomerRouting;
  if(!api) throw new Error('Customer routing API was not exposed');
  await api.load();

  // Regression: the common laundry enhancer must not override actual
  // city-specific originals or inject generic three-photo city galleries.
  const originalSrc='/assets/laundry/original-user-heroes/IMG-20240921-WA0120.jpg';
  const originalHero={
    src:originalSrc,
    dataset:{},
    getAttribute(name){return name==='src'?this.src:null;},
    removeAttribute(){throw new Error('Original hero dimensions must be preserved');},
    style:{}
  };
  const previousQuerySelector=global.document.querySelector;
  const previousPathname=global.location.pathname;
  try {
    global.location.pathname='/rancho-cucamonga-washer-dryer-pickup/';
    global.document.querySelector=selector=>selector==='.site-hero-art img'
      ?originalHero:previousQuerySelector(selector);
    api.enhanceWasherDryerPhotos();
    assertEqual(originalHero.src,originalSrc,'Original Rancho laundry hero is preserved');
    const enhancer=source.slice(source.indexOf('function enhanceWasherDryerPhotos()'),
      source.indexOf('\\nfunction enhanceCityLaundrySearchTerms()'));
    assertEqual(enhancer.includes('buildLaundryGallery(path)'),false,
      'Shared enhancer does not inject repetitive three-image galleries');
  } finally {
    global.document.querySelector=previousQuerySelector;
    global.location.pathname=previousPathname;
  }
  console.log('PASS: original washer/dryer heroes and no repeated galleries');


  const tests=[
    ['Portland','OR','direct','Portland Metro','exact-city','503-868-4455'],
    ['Beaverton','OR','direct','Portland Metro','regional','503-868-4455'],
    ['Denver Metro','CO','direct','Denver Metro','regional','720-604-7498'],
    ['Los Angeles County','CA','partner-recruiting','Los Angeles County','regional','310-774-4304'],
    ['Inland Empire','CA','partner-recruiting','Inland Empire','regional','909-375-6685'],
    ['Orange County','CA','partner-recruiting','Orange County','regional','909-375-6685'],
    ['Riverside County','CA','partner-recruiting','Riverside County','regional','909-375-6685'],
    ['Perris','CA','partner-recruiting','Riverside County','priority-california-city','909-375-6685'],
    ['Victorville','CA','partner-recruiting','Victorville Valley','priority-california-city','909-375-6685'],
    ['Palm Desert','CA','partner-recruiting','Coachella Valley','priority-california-city','909-375-6685'],
    ['Alhambra','CA','partner-recruiting','San Gabriel Valley','priority-california-city','909-375-6685'],
    ['Santa Ana','CA','partner-recruiting','Orange County','priority-california-city','909-375-6685'],
    // Customer-confirmed Oct 11: these three cities use 909 even though the county hub remains 310.
    ['La Mirada','CA','partner-recruiting','Los Angeles County','priority-california-city','909-375-6685'],
    ['Cerritos','CA','partner-recruiting','Los Angeles County','priority-california-city','909-375-6685'],
    ['Pico Rivera','CA','partner-recruiting','Los Angeles County','priority-california-city','909-375-6685'],
    ['Bell','CA','partner-recruiting','Los Angeles County','priority-california-city','310-774-4304'],
    ['Palmdale','CA','partner-recruiting','Antelope Valley','priority-california-city','310-774-4304'],
    ['San Diego','CA','partner-recruiting','San Diego County','priority-california-city','310-774-4304'],
    ['San Francisco','CA','partner-recruiting','San Francisco Bay Area','priority-california-city','310-774-4304'],
    ['Fresno','CA','buyer-review','Central Valley','priority-california-city','310-774-4304'],
    ['Phoenix Metro','AZ','partner-recruiting','Phoenix Metro','regional','602-726-7552'],
    ['Las Vegas Valley','NV','partner-recruiting','Las Vegas Valley','regional',null],
    ['Katy','TX','request-only','Houston Metro','regional',null],
    ['Pearland','TX','request-only','Houston Metro','regional',null],
    ['Frisco','TX','request-only','Dallas-Fort Worth','regional',null],
    ['McKinney','TX','request-only','Dallas-Fort Worth','regional',null],
    ['Cedar Park','TX','request-only','Austin Metro','regional',null],
    ['Schertz','TX','request-only','San Antonio Metro','regional',null],
    ['Socorro','TX','request-only','El Paso Metro','regional',null],
    ['El Paso','TX','request-only','El Paso Metro','regional',null],
    ['Abilene','TX','request-only','Abilene Area','regional',null],
    ['Amarillo','TX','request-only','Amarillo Area','regional',null],
    ['Brownsville','TX','request-only','Rio Grande Valley','regional',null],
    ['Edinburg','TX','request-only','Rio Grande Valley','regional',null],
    ['Harlingen','TX','request-only','Rio Grande Valley','regional',null],
    ['McAllen','TX','request-only','Rio Grande Valley','regional',null],
    ['Mission','TX','request-only','Rio Grande Valley','regional',null],
    ['Pharr','TX','request-only','Rio Grande Valley','regional',null],
    ['Bryan','TX','request-only','Bryan–College Station','regional',null],
    ['College Station','TX','request-only','Bryan–College Station','regional',null],
    ['Corpus Christi','TX','request-only','Corpus Christi Area','regional',null],
    ['Killeen','TX','request-only','Killeen–Temple','regional',null],
    ['Temple','TX','request-only','Killeen–Temple','regional',null],
    ['Laredo','TX','request-only','Laredo Area','regional',null],
    ['Longview','TX','request-only','East Texas (Tyler–Longview)','regional',null],
    ['Tyler','TX','request-only','East Texas (Tyler–Longview)','regional',null],
    ['Lubbock','TX','request-only','Lubbock Area','regional',null],
    ['Midland','TX','request-only','Permian Basin','regional',null],
    ['Odessa','TX','request-only','Permian Basin','regional',null],
    ['Port Arthur','TX','request-only','Beaumont–Port Arthur','regional',null],
    ['San Angelo','TX','request-only','San Angelo Area','regional',null],
    ['Victoria','TX','request-only','Victoria Area','regional',null],
    ['Waco','TX','request-only','Waco Area','regional',null],
    ['Wichita Falls','TX','request-only','Wichita Falls Area','regional',null],
    ['Beaumont','TX','request-only','Beaumont–Port Arthur','regional',null],
    ['Grapevine','TX','request-only','Dallas-Fort Worth','regional',null],
    ['Huntsville','TX','request-only','Huntsville Area','regional',null],
    ['Princeton','TX','request-only','Dallas-Fort Worth','regional',null],
    ['Sherman','TX','request-only','Sherman–Denison Area','regional',null],
    ['Weslaco','TX','request-only','Rio Grande Valley','regional',null],
    ['Unknown Texas Township','TX','request-only','Texas statewide intake','statewide',null],
    ['Columbus','OH','request-only','Ohio statewide intake','statewide',null]
  ];

  for(const [city,state,status,region,level,phone] of tests){
    const result=api.classify(city,state);
    assertEqual(result.status,status,`${city}, ${state} status`);
    assertEqual(result.region,region,`${city}, ${state} region`);
    assertEqual(result.resolution_level,level,`${city}, ${state} resolution`);
    assertEqual(result.phone??null,phone,`${city}, ${state} phone`);
  }

  // Synthetic fixture only: this does NOT add an actual California partner or
  // change production route records. It verifies future verified assignments.
  const ranchoDefault=api.classify('Rancho Cucamonga','CA');
  assertEqual(ranchoDefault.status,'partner-recruiting','Unconfirmed Rancho still recruiting');
  assertEqual(ranchoDefault.phone,'909-375-6685','Default Rancho public number');
  const approvedFixture={
    state:'California',state_code:'CA',region:'Inland Empire',city:'Rancho Cucamonga',
    status:'partner-supported',territory_status:'assigned',
    partner_id:'SYNTHETIC-TEST-ONLY',backup_partner_id:null,
    phone:'555-000-0000',lead_priority:1
  };
  routing.markets.push(approvedFixture);
  try{
    const approved=api.classify('Rancho Cucamonga','California');
    assertEqual(approved.status,'partner-supported','Explicit approved market status honored');
    assertEqual(approved.partner_id,'SYNTHETIC-TEST-ONLY','Explicit partner identity honored');
    assertEqual(approved.resolution_level,'exact-city','Verified exact-city status takes precedence');
    assertEqual(approved.phone,'909-375-6685','Priority customer-facing 909 number remains unchanged');
    assertEqual(api.routingDecision(approved).decision,'PARTNER_NETWORK','Approved route uses partner network');
    assertEqual(api.classify('Fontana','CA').status,'partner-recruiting','Unapproved neighbor remains recruiting');
  } finally {
    routing.markets.pop();
  }
  assertEqual(api.classify('Rancho Cucamonga','CA').status,'partner-recruiting','Test fixture leaves existing state unchanged');
  console.log('PASS: synthetic California city assignment cannot be shadowed by priority fallback');

  // Texas customer appliance pickup requests are intake reviews, never recruiting leads.
  for(const city of ['Houston','Dallas','Austin','San Antonio','El Paso','Bryan','Weslaco','Unknown Texas Township']){
    const info=api.classify(city,'TX'),decision=api.routingDecision(info);
    assertEqual(info.status,'request-only',city+' TX request-only intake');
    assertEqual(decision.decision,'NATIONAL_INTAKE',city+' TX does not route as recruitment');
    assertEqual(decision.action.includes('recruit'),false,city+' TX form has no recruiting action');
  }
  console.log('PASS: Texas city pickup intake stays out of recruitment queue');

  const laDecision=api.routingDecision(api.classify('Los Angeles County','CA'));
  assertEqual(laDecision.decision,'RECRUITING_QUEUE','Los Angeles County decision');
  const denverDecision=api.routingDecision(api.classify('Denver Metro','CO'));
  assertEqual(denverDecision.decision,'DIRECT_OPERATION','Denver Metro decision');
  const fresnoDecision=api.routingDecision(api.classify('Fresno','CA'));
  assertEqual(fresnoDecision.decision,'BUYER_REVIEW','Fresno buyer-review intake rather than partner recruiting');
  assertEqual(fresnoDecision.action.includes('Do not promise pickup'),true,'Fresno availability remains conditional');

  // California legacy forms may contain plural "appliances" instead of singular "appliance".
  // Confirm these still obtain routing metadata and page attribution without changing existing values.
  global.document.createElement=tag=>({tagName:tag,type:'',name:'',value:''});
  function mockForm(fields){
    const nodes={};
    for(const [name,value] of Object.entries(fields)) nodes[name]={name,value,type:name==='source_page'?'hidden':'text'};
    return {
      nodes,
      querySelector(selector){
        const m=String(selector).match(/\[name="([^"]+)"\]/);
        if(m) return this.nodes[m[1]]||null;
        if(String(selector).startsWith('#')) return this.nodes[String(selector).slice(1)]||null;
        return null;
      },
      appendChild(node){this.nodes[node.name]=node;return node;}
    };
  }
  // Stockton/Modesto corridor: matched city + ZIP sets only a review contact.
  // The real qualify() helper must preserve unassigned partner and manual-review status.
  const previousCorridorPath=global.location.pathname;
  try {
    const countyPairs=[['Woodbridge','95258'],['Thornton','95686'],['Tracy','95391'],['Mountain House','95391'],['Lodi','95240'],['Galt','95632']];
    const modestoPairs=[['Salida','95368'],['Riverbank','95367'],['Ceres','95307']];
    const deltaPairs=[['Oakdale','95361'],['Brentwood','94513'],['Oakley','94561'],['Discovery Bay','94505'],['Byron','94514']];
    const positive=[
      ...['stockton-appliance-pickup','stockton-washer-dryer-pickup','stockton-refrigerator-pickup','stockton-stove-oven-pickup'].flatMap(slug=>[...countyPairs,...modestoPairs,...deltaPairs].map(([city,zip])=>[slug,city,zip])),
      ...countyPairs.map(([city,zip])=>['san-joaquin-county-appliance-pickup',city,zip]),
      ...['modesto-appliance-pickup','modesto-washer-dryer-pickup'].flatMap(slug=>modestoPairs.map(([city,zip])=>[slug,city,zip])),
      ...['central-valley-appliance-pickup','central-valley-washer-dryer-pickup'].flatMap(slug=>[...countyPairs,...modestoPairs].map(([city,zip])=>[slug,city,zip]))
    ];
    for(const [slug,city,zip] of positive){
      global.location.pathname='/'+slug+'/';
      const form=mockForm({city,state:'California',zip,appliance:'Washer',condition:'Fully Working',source_page:slug});
      api.qualify(form);
      assertEqual(form.nodes['Routing Phone'].value,'310-774-4304',slug+' '+city+' '+zip+' local review contact');
      assertEqual(form.nodes['Routing Market Status'].value,'request-only',city+' remains request-only');
      assertEqual(form.nodes['Routing Partner ID'].value,'',city+' remains unassigned');
      assertEqual(form.nodes['Routing Backup Partner ID'].value,'',city+' no invented backup partner');
      assertEqual(form.nodes['Routing Decision'].value,'NATIONAL_INTAKE',city+' remains manual review');
      assertEqual(form.nodes['Coverage Promise'].value,'None until qualification and local coverage are confirmed',city+' no coverage promise');
      assertEqual(form.nodes['SEO Page Creation'].value,'Disabled',city+' not creating pages');
      assertEqual(form.nodes.zip.value,zip,city+' retains actual customer ZIP');
    }
    const negative=[
      ['stockton-appliance-pickup','Salida','95367','California'],
      ['stockton-washer-dryer-pickup','Woodbridge','95259','California'],
      ['stockton-appliance-pickup','Thornton','95686','Colorado'],
      ['stockton-appliance-pickup','Brentwood','94561','California'],
      ['stockton-appliance-pickup','Salida','','California'],
      ['san-joaquin-county-appliance-pickup','Ceres','95307','California'],
      ['modesto-appliance-pickup','Woodbridge','95258','California'],
      ['modesto-washer-dryer-pickup','Byron','94514','California'],
      ['california-appliance-pickup','Salida','95368','California'],
      ['stockton-appliance-pickup','Other city','94505','California'],
      ...['central-valley-appliance-pickup','central-valley-washer-dryer-pickup'].flatMap(slug=>[
        [slug,'Salida','95367','California'],
        [slug,'Woodbridge','95259','California'],
        [slug,'Thornton','95686','Colorado'],
        [slug,'Oakley','94561','California'],
        [slug,'Salida','','California'],
        [slug,'Other city','95307','California']
      ])
    ];
    for(const [slug,city,zip,state] of negative){
      global.location.pathname='/'+slug+'/';
      const form=mockForm({city,state,zip,appliance:'Washer',condition:'Fully Working'});
      const before=api.classify(city,state);
      api.qualify(form);
      assertEqual(form.nodes['Routing Phone'].value,before.phone||'',slug+' '+city+' mismatch/out-of-scope preserves existing route');
    }
    console.log('PASS: '+positive.length+' Stockton/Modesto corridor matches, '+negative.length+' mismatch and scope guards; no dispatch or form submission');
  } finally {
    global.location.pathname=previousCorridorPath;
  }

  // Florida city forms use "access_notes" while the statewide hub uses "access".
  // Both must appear in the Formspree routing summary without changing local
  // route status, making dispatch promises, or losing their submitted fields.
  for(const [label,field] of [
    ['Florida dedicated city','access_notes'],
    ['Florida statewide hub','access']
  ]){
    const details='Second floor, stairs, narrow gate, driveway unavailable';
    const form=mockForm({city:'Orlando',state:'FL',appliance:'Washer and dryer set',
      condition:'Needs minor repair',stairs:'One flight',[field]:details});
    api.qualify(form);
    const snapshot=form.nodes['Qualification Snapshot'].value;
    assertEqual(snapshot.includes(details),true,label+' access is retained in qualification snapshot');
    assertEqual(form.nodes[field].value,details,label+' submitted source access remains unchanged');
    assertEqual(form.nodes['Routing State Code'].value,'FL',label+' keeps state');
    assertEqual(form.nodes['Routing Region'].value,'Central Florida',label+' keeps regional routing');
    assertEqual(form.nodes['Routing Market Status'].value,'request-only',label+' is not a service promise');
    assertEqual(form.nodes['Routing Decision'].value,'NATIONAL_INTAKE',label+' remains review only');
  }
  console.log('PASS: Florida city and statewide access both included in safe routing summary');

  // Newer city intake names must not disappear from the dispatch summary.
  const ranchoDetails=mockForm({
    city:'Rancho Cucamonga',state:'CA',appliance:'Washer',
    condition:'Working With Issues',stairs:'1 Flight',
    access:'Gated driveway',appliance_details:'Fills but will not spin',condition_details:''
  });
  api.qualify(ranchoDetails);
  assertEqual(ranchoDetails.nodes['Qualification Snapshot'].value.includes('Fills but will not spin'),true,
    'Rancho required appliance details retained in qualification snapshot');
  assertEqual(ranchoDetails.nodes['Customer Defect Explanation'].value.includes('Fills but will not spin'),true,
    'Rancho defect summary retains required details when optional notes are empty');
  const vancouverAccess=mockForm({
    city:'Vancouver',state:'WA',appliance:'Dryer',condition:'Needs Repair',
    access_details:'Gated garage with elevator'
  });
  api.qualify(vancouverAccess);
  assertEqual(vancouverAccess.nodes['Qualification Snapshot'].value.includes('Gated garage with elevator'),true,
    'Vancouver access_details alias retained for dispatch');
  assertEqual(vancouverAccess.nodes['Customer Defect Explanation'].value.includes('Gated garage with elevator'),true,
    'Vancouver repair-condition dispatch retains access notes');
  console.log('PASS: new California and Washington intake details appear in dispatch summaries');


  // Partner recruitment is an internal market catalog state, never a customer-form label.
  // Preserve route phones/regions while ensuring the submitted Formspree fields reflect pickup review.
  for(const [city,state] of [
    ['Rancho Cucamonga','CA'],['Phoenix','AZ'],['Vancouver','WA'],['Austin','TX'],
    ['Portland','OR'],['Denver','CO']
  ]){
    const intake=mockForm({city,state,appliance:'Washer',condition:'Fully Working'});
    api.qualify(intake);
    const actualStatus=api.classify(city,state).status;
    if(actualStatus==='partner-recruiting'){
      assertEqual(intake.nodes['Routing Market Status'].value,'request-only',city+' submitted market status');
      assertEqual(intake.nodes['Routing Decision'].value,'NATIONAL_INTAKE',city+' submitted customer decision');
    }else{
      assertEqual(intake.nodes['Routing Market Status'].value,actualStatus,city+' keeps verified routing status');
    }
    for(const name of ['Routing Market Status','Routing Decision','Routing Network Tier','Routing Next Action']){
      assertEqual(/recruit/i.test(String(intake.nodes[name].value)),false,city+' no recruiting text in '+name);
    }
  }
  console.log('PASS: customer appliance pickup forms never submit recruiting labels, even where internal recruiting state remains');

  // Forms across markets submit different labels for non-fully-working appliances.
  // Every reported problem must receive the explicit partner-review gate.
  const conditionCases=[
    ['Fully Working',false],
    ['Working With Issues',true],
    ['Working, but has a problem (explain below)',true],
    ['Needs Repair',true],
    ['Needs minor repair',true],
    ['Not Working',true],
    ['Unknown',true],
    ['Mixed Load',true],
    ['Mixed Load - Mixed Conditions',true],
    ['Mostly working multi-appliance load',true],
    ['Broken',true]
  ];
  for(const [condition,review] of conditionCases){
    const form=mockForm({city:'Pico Rivera',state:'California',appliance:'Washer',condition});
    api.qualify(form);
    const expected=review?'REVIEW REPORTED CONDITION WITH PARTNER BEFORE DISPATCH':'CONFIRM CONDITION AND AVAILABILITY BEFORE DISPATCH';
    assertEqual(form.nodes['Dispatch Condition Gate'].value,expected,'Condition review gate: '+condition);
    assertEqual(form.nodes['Routing Phone'].value,'909-375-6685','Condition fix preserves customer routing');
  }
  console.log('PASS: '+conditionCases.length+' actual appliance-condition dispatch labels');

  // Regression: a real Washington intake option ("Mixed load - majority working")
  // was previously rewritten to Unknown when the shared browser enhancement ran.
  // Exercise the enhancement itself using a minimal browser form mock.
  const conditionEnhancementStart=source.indexOf('function enhanceApplianceConditionIntake()');
  const conditionEnhancementEnd=source.indexOf('\nfunction enhanceRequestNextSteps()',conditionEnhancementStart);
  if(conditionEnhancementStart<0||conditionEnhancementEnd<=conditionEnhancementStart){
    throw new Error('Unable to find shared condition enhancement for regression test');
  }
  const conditionEnhancer=new Function('document',source.slice(conditionEnhancementStart,conditionEnhancementEnd)+'\nreturn enhanceApplianceConditionIntake;');
  function checkConditionPreservation(initialOptions,selectedValue,expectedOptionCount){
    const listener={};
    const select={
      value:selectedValue,
      options:initialOptions.map(value=>({value})),
      appendChild(option){this.options.push(option);},
      addEventListener(type,callback){listener[type]=callback;},
      closest(){return null;},
      insertAdjacentElement(_position,label){this.detailsLabel=label;}
    };
    const documentMock={
      querySelectorAll:()=>[{
        querySelector(selector){
          if(selector==='select[name="condition"]')return select;
          if(selector==='[name="condition_details"]')return null;
          return null;
        }
      }],
      createElement(tag){
        return {
          tagName:tag,
          style:{},
          appendChild(child){this.child=child;},
          setAttribute(key,value){this[key]=value;}
        };
      }
    };
    conditionEnhancer(documentMock)();
    assertEqual(select.value,selectedValue,'Preserve actual selected condition');
    assertEqual(select.options.length,expectedOptionCount,'Do not replace/delete original condition options');
    assertEqual(select.options.some(x=>x.value.toLowerCase()==='mixed load - majority working'),true,'Mixed load remains available');
    assertEqual(select.options.some(x=>x.value==='Working With Issues'),true,'Working-with-issues choice available');
    assertEqual(select.detailsLabel.child.required,true,'Mixed load requires item-by-item details');
    select.value='Fully working';
    listener.change();
    assertEqual(select.detailsLabel.child.required,false,'Fully working does not require fault details');
    select.value='Needs minor repair';
    listener.change();
    assertEqual(select.detailsLabel.child.required,true,'Repair condition requires fault details');
    select.value='Minor repair needed';
    listener.change();
    assertEqual(select.detailsLabel.child.required,true,'Texas minor-repair option requires details');
    select.value='Mostly working multi-appliance load';
    listener.change();
    assertEqual(select.detailsLabel.child.required,true,'Texas mixed-appliance load requires details');
    return select.options;
  }
  checkConditionPreservation(
    ['', 'Fully working','Needs minor repair','Not working','Unknown','Mixed load - majority working'],
    'Mixed load - majority working',7
  );
  const injectedMixedOptions=checkConditionPreservation(
    ['', 'Fully working','Needs minor repair','Not working','Unknown'],
    'Mixed Load - Majority Working',7
  );
  assertEqual(injectedMixedOptions.find(x=>x.value==='Mixed Load - Majority Working').textContent,'Mixed load (reviewed individually)','Injected label follows owner-approved individual review');
  console.log('PASS: mixed appliance load preserved in the live form enhancement');


  global.location.pathname='/victorville-appliance-pickup/';
  const legacy=mockForm({city:'Victorville',state:'California',appliances:'Washer and dryer',condition:'Fully Working'});
  api.qualify(legacy);
  assertEqual(legacy.nodes.source_page.value,'victorville-appliance-pickup','Legacy form gains page source');
  assertEqual(legacy.nodes['Routing Region'].value,'Victorville Valley','Legacy California region');
  assertEqual(legacy.nodes['Routing Phone'].value,'909-375-6685','Legacy California phone');
  assertEqual(legacy.nodes['Routing Decision'].value,'NATIONAL_INTAKE','Legacy request never promises service');
  assertEqual(legacy.nodes['Qualification Snapshot'].value,'Washer and dryer | Fully Working','Legacy plural appliances captured');
  global.location.pathname='/fontana-appliance-pickup/';
  const existing=mockForm({city:'Fontana',state:'California',appliance:'Refrigerator',condition:'Fully Working',source_page:'original-campaign-source'});
  api.qualify(existing);
  assertEqual(existing.nodes.source_page.value,'original-campaign-source','Existing page source preserved');
  // Verify that older California city/laundry forms receive attribution only
  // when the page slug and state are a known, correct location.
  global.location.pathname='/alhambra-washer-dryer-pickup/';
  const missingCity=mockForm({state:'California',appliance:'Washer / Dryer',condition:'Fully Working'});
  assertEqual(api.isCustomerPickupForm(missingCity),true,'City-less Alhambra pickup qualifies for routing');
  api.ensureRequestAttribution(missingCity);
  assertEqual(missingCity.nodes.city.value,'Alhambra','City inferred from real Alhambra CA route');
  assertEqual(missingCity.nodes.source_page.value,'alhambra-washer-dryer-pickup','City-less source captured');
  api.qualify(missingCity);
  assertEqual(missingCity.nodes['Routing Phone'].value,'909-375-6685','Alhambra partner-recruiting phone');
  assertEqual(missingCity.nodes['Routing Decision'].value,'NATIONAL_INTAKE','No pickup promise from inferred city');

  global.location.pathname='/bell-washer-dryer-pickup/';
  const bell=mockForm({state:'CA',appliances:'Washer and dryer',condition:'Unknown'});
  api.ensureRequestAttribution(bell);
  assertEqual(bell.nodes.city.value,'Bell','Southeast LA pickup city inferred');
  api.qualify(bell);
  assertEqual(bell.nodes['Routing Phone'].value,'310-774-4304','Bell regional contact mapping');

  // Keep city-specific 909 dispatch even for older laundry HTML that omits city.
  for(const [slug,city] of [['la-mirada','La Mirada'],['cerritos','Cerritos'],['pico-rivera','Pico Rivera']]){
    global.location.pathname='/'+slug+'-washer-dryer-pickup/';
    const form=mockForm({state:'California',appliance:'Washer and Dryer Set',condition:'Fully Working'});
    api.ensureRequestAttribution(form);
    assertEqual(form.nodes.city.value,city,city+' laundry inferred verified city');
    api.qualify(form);
    assertEqual(form.nodes['Routing Phone'].value,'909-375-6685',city+' laundry request routes to 909');
    assertEqual(form.nodes.source_page.value,slug+'-washer-dryer-pickup',city+' original source preserved');
    assertEqual(form.nodes['Routing Decision'].value,'NATIONAL_INTAKE',city+' does not promise pickup');
  }

  // Vancouver's live request form must expose the fields required for
  // customer-routing enrichment; city+ZIP combined text cannot be classified.
  const vancouverHtml=fs.readFileSync('vancouver-appliance-pickup/index.html','utf8');
  const vancouverForm=(vancouverHtml.match(/<form\b[\s\S]*?<\/form>/i)||[])[0]||'';
  if(!vancouverForm.includes('action="https://formspree.io/f/mvzeapzd"')){
    throw new Error('Vancouver request form is missing its approved Formspree action');
  }
  for(const fieldName of ['state','city','zip','appliance','condition','phone','source_page']){
    if(!vancouverForm.includes('name="'+fieldName+'"')){
      throw new Error('Vancouver request form cannot route without '+fieldName);
    }
  }
  global.location.pathname='/vancouver-appliance-pickup/';
  const vancouver=mockForm({
    city:'Vancouver',state:'Washington',zip:'98682',
    appliance:'Multiple Major Appliances',condition:'Mixed load - majority working'
  });
  assertEqual(api.isCustomerPickupForm(vancouver),true,'Vancouver form is eligible for customer routing');
  api.qualify(vancouver);
  assertEqual(vancouver.nodes['Routing Region'].value,'Clark County','Vancouver route uses Clark County');
  assertEqual(vancouver.nodes['Routing Phone'].value,'503-868-4455','Vancouver route uses Washington contact');
  assertEqual(vancouver.nodes['Routing Decision'].value,'NATIONAL_INTAKE','Do not promise assigned partner before verification');
  assertEqual(vancouver.nodes.source_page.value,'vancouver-appliance-pickup','Vancouver request attribution');
  assertEqual(vancouver.nodes['Dispatch Condition Gate'].value,'REVIEW REPORTED CONDITION WITH PARTNER BEFORE DISPATCH','Mixed Vancouver load needs review');
  console.log('PASS: Vancouver form fields, Clark County routing and mixed-load gate');

  // A paid quote is an explicit opt-in only, never a charge or confirmed pickup.
  const homeHtml=fs.readFileSync('index.html','utf8');
  const homeRequest=(homeHtml.match(/<form action="https:\/\/formspree\.io\/f\/mvzeapzd"[\s\S]*?<\/form>/i)||[])[0]||'';
  if(!homeRequest.includes('name="paid_removal_preference"')||
      !homeRequest.includes('value="free_only"')||
      !homeRequest.includes('value="quote_ok"')||
      !homeRequest.includes('value=""'))throw Error('Homepage paid quote choice must be required, empty by default, and explicit');
  if(!source.includes('loadPaidRemovalChoice();'))throw Error('City forms must use the shared quote choice enhancement');
  for(const [value,expected] of [
    ['free_only','FREE_PICKUP_ONLY'],
    ['quote_ok','QUOTE_REVIEW_ONLY'],
    ['', 'NO_PAID_QUOTE_AUTHORIZATION']
  ]){
    const request=mockForm({
      city:'Rancho Cucamonga',state:'CA',appliance:'Washer and Dryer Set',
      condition:'Fully Working',paid_removal_preference:value
    });
    api.qualify(request);
    assertEqual(request.nodes['Paid Removal Quote Gate'].value,expected,
      'Explicit paid quote preference '+(value||'empty'));
    assertEqual(request.nodes['Routing Phone'].value,'909-375-6685',
      'Paid quote preference must not alter established routing');
    assertEqual(request.nodes['Paid Removal Next Step'].value.includes('Do not charge or book automatically.'),value==='quote_ok',
      'Quote interest never authorizes a charge and free-only must stay free-only');
  }

  // A failed/blocked validation may leave the normalized hidden preference in the
  // form. On retry, honor the current visible legacy paid_option, not that stale field.
  for(const [before,after,expected,normalized] of [
    ['Yes, after seeing the price','No, free pickup only','FREE_PICKUP_ONLY','free_only'],
    ['No, free pickup only','Yes, after seeing the price','QUOTE_REVIEW_ONLY','quote_ok'],
    ['Yes, after seeing the price','','NO_PAID_QUOTE_AUTHORIZATION',''],
    ['', 'No, free pickup only','FREE_PICKUP_ONLY','free_only']
  ]){
    const request=mockForm({
      city:'Kingwood',state:'TX',appliance:'Freezer',
      condition:'Fully Working',paid_option:before
    });
    api.qualify(request);
    request.nodes.paid_option.value=after;
    api.qualify(request);
    assertEqual(request.nodes['Paid Removal Quote Gate'].value,expected,'Changed Texas quote choice');
    assertEqual(request.nodes.paid_removal_preference.value,normalized,'Legacy normalized value refreshed');
    assertEqual(request.nodes['Paid Removal Next Step'].value.includes('Do not charge or book automatically.'),
      expected==='QUOTE_REVIEW_ONLY','Changed quote selection does not authorize charge');
  }
  console.log('PASS: resubmitted Texas legacy paid choices honor the latest customer selection');
  console.log('PASS: explicit free-only versus paid quote opt-in and no automatic charge');
  // High-priority city forms must work without an optional dynamically loaded script.
  // Dynamic enhancement checks the name before insertion to avoid double fields.
  const staticQuoteCities=["upland","claremont","la-verne","san-dimas","pomona","fontana"];
  for (const slug of staticQuoteCities) {
    const html=fs.readFileSync(slug+'-appliance-pickup/index.html','utf8');
    const form=(html.match(/<form\b[\s\S]*?<\/form>/i)||[])[0]||'';
    const fields=form.match(/name="paid_removal_preference"/g)||[];
    assertEqual(fields.length,1,slug+' static paid removal question once');
    for(const value of ['','free_only','quote_ok']){
      assertEqual(form.includes('option value="'+value+'"'),true,slug+' explicit '+(value||'blank')+' choice');
    }
    assertEqual(/<select[^>]*name="paid_removal_preference"[^>]*\brequired\b/i.test(form),false,
      slug+' quote consent is not required');
    assertEqual(form.includes('action="https://formspree.io/f/mvzeapzd"'),true,
      slug+' approved Formspree action retained');
    assertEqual(form.includes('name="source_page"'),true,slug+' attribution retained');
  }
  const quoteEnhancement=fs.readFileSync('assets/paid-removal-choice.js','utf8');
  assertEqual(quoteEnhancement.includes("form.querySelector('[name=\"paid_removal_preference\"]')"),true,
    'Optional quote enhancer must not duplicate existing city choice');
  console.log('PASS: six static priority-city opt-in forms and duplicate avoidance');

  // Exercise the actual optional form enhancer in isolated DOM stubs.
  const vm=require('node:vm');
  for(const [pathname,base,expected] of [
    ['/oro-valley-az-appliance-pickup/','/',true],
    ['/marana-az-washer-dryer-pickup/','/',true],
    ['/repo/tanque-verde-az-freezer-pickup/','/repo/',true],
    ['/flagstaff-az-appliance-pickup/','/',false],
    ['/rancho-cucamonga-appliance-pickup/','/',false]
  ]){
    let removed=false;
    const accessLabel={textContent:'Loading access, stairs, parking and carry distance',remove(){removed=true;}};
    const paidLabel={textContent:'Optional paid removal quote only if free pickup is unavailable',firstChild:{textContent:'old'}};
    const paid={value:'quote_only',options:[],closest:()=>paidLabel,appendChild(o){this.options.push(o);}};
    const form={querySelector(selector){
      if(selector==='input[name="access"]')return {closest:()=>accessLabel};
      if(selector==='select[name="paid_option"]'||selector==='[name="paid_option"]')return paid;
      if(selector==='[name="floor"][required]'||selector==='[name="stairs"][required]')return {};
      return null;
    }};
    vm.runInNewContext(quoteEnhancement,{location:{pathname},window:{FreeReliableCustomerRouting:{siteBase:()=>base,isCustomerPickupForm:()=>true}},document:{querySelectorAll:()=>[form],createElement:()=>({})}});
    assertEqual(removed,expected,pathname+' redundant access removal');
    assertEqual(paidLabel.firstChild.textContent,expected?'If free pickup is unavailable, would you consider paying a pickup fee? (Optional)':'old',pathname+' question');
    assertEqual(paid.options.map(o=>o.value+':'+o.textContent).join('|'),expected?':Select (optional)|quote_only:Yes|free_only:No':'',pathname+' submission values retained');
    assertEqual(paid.value,'quote_only',pathname+' existing choice retained');
  }
  console.log('PASS: Southern Arizona form simplification and out-of-region isolation');

  for(const [pathname,yes,expected] of [
    ['/mesa-appliance-pickup/','quote_ok',true],
    ['/casa-grande-az-appliance-pickup/','quote_only',true],
    ['/rancho-cucamonga-appliance-pickup/','quote_ok',false]
  ]){
    const label={firstChild:{nodeType:3,textContent:'old'}};
    const paid={value:yes,options:[{value:''},{value:yes},{value:'free_only'}],closest:()=>label,
      set textContent(v){this.options=[];},appendChild(o){this.options.push(o);}};
    const form={querySelector(selector){
      if(selector==='select[name="paid_option"],select[name="paid_removal_preference"]'||selector==='[name="paid_removal_preference"]')return paid;
      return null;
    }};
    vm.runInNewContext(quoteEnhancement,{location:{pathname},window:{FreeReliableCustomerRouting:{siteBase:()=>"/",isCustomerPickupForm:()=>true}},document:{querySelectorAll:()=>[form],createElement:()=>({})}});
    assertEqual(label.firstChild.textContent,expected?'If free pickup is unavailable, would you consider paying a pickup fee? (Optional)':'old',pathname+' metro question');
    assertEqual(paid.value,yes,pathname+' original opt-in value retained');
    if(expected)assertEqual(paid.options.map(o=>o.value+':'+o.textContent).join('|'),':Select (optional)|'+yes+':Yes|free_only:No',pathname+' metro options');
  }
  console.log('PASS: Phoenix metro choices and non-Arizona isolation');


  global.location.pathname='/denver-refrigerator-pickup/';
  const denver=mockForm({state:'Colorado',appliance:'Refrigerator'});
  api.ensureRequestAttribution(denver);
  assertEqual(denver.nodes.city.value,'Denver','Verified direct-market city inferred');
  api.qualify(denver);
  assertEqual(denver.nodes['Routing Decision'].value,'DIRECT_OPERATION','Real direct market retained');

  global.location.pathname='/california-washer-dryer-pickup/';
  const statewide=mockForm({state:'California',appliance:'Washer'});
  api.ensureRequestAttribution(statewide);
  assertEqual(!!statewide.nodes.city,false,'Never infer California as a city');
  assertEqual(!!statewide.nodes.source_page,true,'Regional form still gets provenance');

  global.location.pathname='/clovis-appliance-pickup/';
  const crossCity=mockForm({city:'Fresno',state:'CA',appliance:'Stove',source_page:'verified-campaign'});
  api.ensureRequestAttribution(crossCity);
  assertEqual(crossCity.nodes.city.value,'Fresno','Explicit customer pickup city not overwritten');
  assertEqual(crossCity.nodes.source_page.value,'verified-campaign','Existing campaign attribution not overwritten');

  global.location.pathname='/nonexistent-city-washer-dryer-pickup/';
  const unknown=mockForm({state:'CA',appliance:'Washer'});
  api.ensureRequestAttribution(unknown);
  assertEqual(!!unknown.nodes.city,false,'Unverified city slug is not fabricated');
  global.location.pathname='/';

  // Texas traffic provenance: annotate eligible TX requests, never invent a
  // Google/Facebook source when the browser supplies no UTM or external referrer.
  const provenancePath=global.location.pathname;
  try {
    global.location.pathname='/katy-appliance-pickup/';
    const txSourceForm=mockForm({city:'Katy',state:'Texas',appliance:'Refrigerator',condition:'Fully working'});
    api.qualify(txSourceForm);
    assertEqual(txSourceForm.nodes['Traffic Source (Observed)'].value,
      'Direct / unknown','TX source remains unknown without UTM or referrer');
    assertEqual(txSourceForm.nodes['Traffic Source Method'].value,
      'No UTM or external referrer available','TX source method correctly describes uncertainty');
    assertEqual(txSourceForm.nodes['Routing Region'].value,
      'Houston Metro','Texas routing unaffected by source tracking');

    global.location.pathname='/salem-appliance-pickup/';
    const salemSourceForm=mockForm({city:'Salem',state:'OR',appliance:'Refrigerator',condition:'Fully working'});
    api.qualify(salemSourceForm);
    assertEqual(salemSourceForm.nodes['Traffic Source (Observed)'].value,
      'Direct / unknown','Existing Salem provenance remains active');

    global.location.pathname='/phoenix-appliance-pickup/';
    const azSourceForm=mockForm({city:'Phoenix',state:'AZ',appliance:'Washer',condition:'Fully working'});
    api.qualify(azSourceForm);
    assertEqual(azSourceForm.nodes['Traffic Source (Observed)'].value,
      'Direct / unknown','All genuine customer pickup markets receive provenance without invented referrals');
  } finally {
    global.location.pathname=provenancePath;
  }
  console.log('PASS: Texas observed traffic source is attributed without false Google/Facebook claims');

  console.log('PASS: legacy form alias, page attribution, confirmed route metadata and preexisting attribution');

  // Original user-selected laundry heroes must not be replaced by the generic
  // five-photo rotation; duplicate gallery injection must also be skipped.
  // This regression covers the actual shared helper, not just static markup.
  const savedQuerySelector=global.document.querySelector;
  const savedPath=global.location.pathname;
  try {
    for(const [slug,imgSrc] of [
      ['rancho-cucamonga','/assets/laundry/original-user-heroes/IMG-20240921-WA0120.jpg'],
      ['fontana','/assets/laundry/original-user-heroes/IMG-20230603-WA0032-2.jpg'],
      ['claremont','/assets/laundry/original-user-heroes/1000274700(10).jpg'],
      ['pomona','/assets/laundry/original-user-heroes/IMG-20230715-WA0046-2.jpg']
    ]) {
      global.location.pathname='/'+slug+'-washer-dryer-pickup/';
      const img={src:imgSrc,getAttribute(name){return name==='src'?this.src:null;}};
      let galleryQueries=0;
      global.document.querySelector=(selector)=>{
        if(selector==='.site-hero-art img')return img;
        if(selector==='.site-laundry-photo-showcase')galleryQueries++;
        return null;
      };
      api.enhanceWasherDryerPhotos();
      assertEqual(img.src,imgSrc,slug+' preserves the approved original washer/dryer hero');
      assertEqual(galleryQueries,0,slug+' does not inject generic rotating photo gallery');
    }
  } finally {
    global.location.pathname=savedPath;
    global.document.querySelector=savedQuerySelector;
  }
  console.log('PASS: original city laundry heroes do not rotate or gain generic galleries');

  console.log(`PASS: ${tests.length} customer routing regression cases, including regional-form labels`);
  // Run the delayed-validation regression in the existing CI entry point.
  require('./test-customer-routing-delayed-validation.cjs');
}

main().catch(err=>{
  console.error(err.stack||err);
  process.exit(1);
});
