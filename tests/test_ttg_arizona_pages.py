"""Arizona TTG Gold: only missing local pages; preserve known organic routes."""
import json,re,unittest,tempfile,copy
from pathlib import Path
from scripts.ttg_state_batch_qa import ROOT,Page,check_manifest,approved_index_paths,TUCSON_INDEX_PATHS
class ArizonaGold(unittest.TestCase):
 @classmethod
 def setUpClass(cls):
  cls.manifest=ROOT/"data/ttg-state-batches/AZ.json";cls.m=json.loads(cls.manifest.read_text());cls.pages=cls.m["pages"]
 def test_matrix_and_preservation(self):
  self.assertEqual(check_manifest(self.manifest),[])
  self.assertEqual(len(self.m["communities"]),70)
  self.assertEqual(len(self.pages)+len(self.m["preserved_existing_category_paths"]),350+len(self.m.get("county_request_paths",[])))
  self.assertEqual(set(self.m.get("county_request_paths",[])),{f"{county}-county-az-{intent}-pickup/index.html" for county in ("maricopa","pinal","pima") for intent in ("appliance","washer-dryer")})
  self.assertTrue(set(self.m["county_request_paths"])<=set(self.pages))
  self.assertFalse(set(self.pages)&set(self.m["preserved_existing_category_paths"]))
  for path in self.m["preserved_existing_category_paths"]:self.assertTrue((ROOT/path).is_file(),path)
  self.assertIn("phoenix-appliance-pickup/index.html",self.m["preserved_existing_category_paths"])
  self.assertIn("phoenix-washer-dryer-pickup/index.html",self.m["preserved_existing_category_paths"])
  self.assertIn("glendale-az-appliance-pickup/index.html",self.m["preserved_existing_category_paths"])
  self.assertIn("el-mirage-az-appliance-pickup/index.html",self.m["preserved_existing_category_paths"])
 def test_safe_forms_and_photos(self):
  seen=set()
  for path in self.pages:
   html=(ROOT/path).read_text();p=Page();p.feed(html)
   self.assertEqual(p.h1,1,path);self.assertEqual(len(p.forms),1,path)
   self.assertEqual(len(p.images),2,path);self.assertEqual(p.state_options,["","AZ"],path)
   expected_robots = "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" if path in approved_index_paths(ROOT,"AZ") else "noindex, follow"
   self.assertEqual(p.robots,[expected_robots],path)
   for q in ("Free Reliable Appliance Pickup",'name="source_page"','name="phone"','name="photos_available"','name="paid_option"','name="privacy_acknowledgment"','name="_subject" value="AZ ','https://formspree.io/f/mvzeapzd'):
    self.assertIn(q,html,path)
   self.assertNotIn("pickup eligibility",html.lower(),path)
   self.assertNotIn("New Mexico",html,path)
   if path.endswith("-washer-dryer-pickup/index.html"):
    photo=re.search(r'<figure><img src="([^"]+)"',html);self.assertIsNotNone(photo,path);
    if path not in self.m.get("county_request_paths",[]):seen.add(photo.group(1))
   if path.endswith("-stove-oven-pickup/index.html"):
    self.assertIn('name="fuel_type"',html,path);self.assertIn('name="connection_status"',html,path)
  self.assertEqual(len(seen),len([p for p in self.pages if p.endswith("-washer-dryer-pickup/index.html") and p not in self.m.get("county_request_paths",[])]))
 def test_indexing_release_guard(self):
  self.assertIn("Arizona Free Appliance Pickup",(ROOT/"arizona-appliance-pickup/index.html").read_text())
  sitemap=(ROOT/"sitemap.xml").read_text()
  approved=approved_index_paths(ROOT,"AZ")
  self.assertEqual(approved,TUCSON_INDEX_PATHS)
  for path in self.pages:
   loc="<loc>https://freereliableappliancepickup.com/"+path.removesuffix("index.html")+"</loc>"
   self.assertEqual(sitemap.count(loc),int(path in approved),path)
  l=json.loads((ROOT/"data/ttg-release-readiness/AZ.json").read_text());self.assertEqual(l["verified_cities"],[])
  self.assertFalse(l["form_receipt"]["verified"]);self.assertFalse(l["owner_release_approval"]["approved"])
 def test_scoped_activation_fails_closed(self):
  ledger=json.loads((ROOT/"data/ttg-release-readiness/AZ.json").read_text())
  with tempfile.TemporaryDirectory() as d:
   root=Path(d);target=root/"data/ttg-release-readiness/AZ.json";target.parent.mkdir(parents=True)
   for key,value in (("paths",["pima-county-az-appliance-pickup/index.html"]),("owner_approval",{"approved":False}),("operator_confirmation",{"automatic_dispatch":True}),("form_receipt",{"verified":False})):
    modified=copy.deepcopy(ledger);modified["scoped_index_activation"][key]=value
    target.write_text(json.dumps(modified))
    with self.assertRaises((ValueError,KeyError,TypeError)):approved_index_paths(root,"AZ")
   modified=copy.deepcopy(ledger)
   modified["scoped_index_activation"]["operator_confirmation"]["zip_codes"][0]="10001"
   modified["owner_coverage_confirmation"]["accepted_request_zips"][0]="10001"
   target.write_text(json.dumps(modified))
   with self.assertRaises(ValueError):approved_index_paths(root,"AZ")
   target.write_text(json.dumps(ledger));self.assertEqual(approved_index_paths(root,"AZ"),TUCSON_INDEX_PATHS)
   self.assertEqual(approved_index_paths(root,"OR"),set())
   del ledger["scoped_index_activation"];target.write_text(json.dumps(ledger));self.assertEqual(approved_index_paths(root,"AZ"),set())
 def test_state_hub_customer_intake_first(self):
  h=(ROOT/"arizona-appliance-pickup/index.html").read_text()
  self.assertIn("Arizona Free Appliance Pickup",h)
  self.assertIn('Free Reliable Appliance Pickup',h)
  self.assertEqual(h.index('<section id="request"'),h.index('<main>')+len('<main>\n'))
  for text in ('name="photos_available" required','name="access" required','name="message" required','name="privacy_acknowledgment" value="acknowledged" required','name="paid_option"'):
   self.assertIn(text,h)
  self.assertIn('action="https://formspree.io/f/mvzeapzd"',h)
  self.assertIn('content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"',h)
if __name__=="__main__":unittest.main()
