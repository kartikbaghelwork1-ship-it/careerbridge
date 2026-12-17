import json,sys,tempfile,unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
from backend.app import create_app
class FullProjectTests(unittest.TestCase):
 def setUp(self):
  self.temp=tempfile.TemporaryDirectory();self.db=Path(self.temp.name)/'db.sqlite3';self.app=create_app(self.db,True);self.a=self.app.test_client();self.b=self.app.test_client();self.h={'X-CareerBridge':'1','Origin':'http://localhost'}
 def tearDown(self):self.temp.cleanup()
 def register(self,c,email='first@example.com'):
  r=c.post('/api/auth/register',json={'email':email,'password':'example-password-123'},headers=self.h);self.assertEqual(r.status_code,200);return r
 def test_full_workspace_survives_signout_and_login(self):
  self.register(self.a);s=self.a.get('/api/state').json;s.update(tasks=['interview'],saved=[2],resume='Education and project text',answers={'0':'My project answer'});s['profile'].update(name='Demo Student',skills='Python, SQL, Excel, Statistics, Visualization, Communication',interest='Data & analytics')
  self.assertEqual(self.a.put('/api/state',json=s,headers=self.h).status_code,200)
  self.assertEqual(self.a.get('/api/recommendations').json['careers'][0]['score'],100)
  self.a.post('/api/auth/logout',json={},headers=self.h);self.assertEqual(self.a.get('/api/state').status_code,401)
  self.assertEqual(self.a.post('/api/auth/login',json={'email':'first@example.com','password':'example-password-123'},headers=self.h).status_code,200)
  self.assertEqual(self.a.get('/api/state').json,s)
  another=create_app(self.db,True).test_client();another.post('/api/auth/login',json={'email':'first@example.com','password':'example-password-123'},headers=self.h);self.assertEqual(another.get('/api/state').json,s)
 def test_users_are_isolated(self):
  self.register(self.a);self.register(self.b,'second@example.com');s=self.a.get('/api/state').json;s['saved']=[3];self.a.put('/api/state',json=s,headers=self.h);self.assertEqual(self.b.get('/api/state').json['saved'],[])
 def test_validation_and_csrf(self):
  self.register(self.a);s=self.a.get('/api/state').json;s['profile']['hours']=0
  self.assertEqual(self.a.put('/api/state',json=s,headers=self.h).status_code,400)
  self.assertEqual(self.a.put('/api/state',json=s,headers={'X-CareerBridge':'1','Origin':'https://foreign.example'}).status_code,403)
  self.assertEqual(self.a.put('/api/state',json=s).status_code,403)
 def test_wrong_password_rate_limit(self):
  self.register(self.a)
  for i in range(10):self.assertEqual(self.b.post('/api/auth/login',json={'email':'first@example.com','password':'wrong-password-123'},headers=self.h).status_code,401)
  self.assertEqual(self.b.post('/api/auth/login',json={'email':'first@example.com','password':'wrong-password-123'},headers=self.h).status_code,429)
 def test_malformed_input_is_rejected_without_server_error(self):
  raw=lambda method,url,body:getattr(self.a,method)(url,data=body,content_type='application/json',headers=self.h).status_code
  self.assertEqual(raw('post','/api/auth/register','{"email":"a\\ud800@b.co","password":"1234567890"}'),400)
  self.assertEqual(raw('post','/api/auth/register','{"email":"a@b.co","password":"\\ud800234567890"}'),400)
  self.register(self.a);s=self.a.get('/api/state').json
  s['profile']['cgpa']=10**400;self.assertEqual(raw('put','/api/state',json.dumps(s)),400)
  s['profile']['cgpa']=8;s['resume']='x'*30001;self.assertEqual(raw('put','/api/state',json.dumps(s)),400)
 def test_stale_tab_cannot_write_into_another_account(self):
  self.register(self.a);s=self.a.get('/api/state').json;s['resume']='Written by first'
  self.register(self.a,'second@example.com')
  self.assertEqual(self.a.put('/api/state',json=s,headers={**self.h,'X-CareerBridge-Account':'first%40example.com'}).status_code,401)
  self.assertEqual(self.a.get('/api/state').json['resume'],'')
  self.assertEqual(self.a.put('/api/state',json=s,headers={**self.h,'X-CareerBridge-Account':'second%40example.com'}).status_code,200)
 def test_me_reports_guest_and_signed_in_user(self):
  r=self.a.get('/api/auth/me');self.assertEqual((r.status_code,r.json),(200,{'email':None}))
  self.register(self.a);self.assertEqual(self.a.get('/api/auth/me').json,{'email':'first@example.com'})
 def test_frontend_and_backend_career_lists_match(self):
  from backend import core
  text=(core.ROOT/'dist'/'data.js').read_text(encoding='utf-8');start=text.index('const ROLES = ')+len('const ROLES = ')
  self.assertEqual([(r['name'],r['domain'],r['skills']) for r in json.loads(text[start:text.index('];',start)+1])],core.ROLES)
 def test_target_city_and_career_answers(self):
  self.register(self.a);s=self.a.get('/api/state').json
  s.update(target='Embedded Engineer',city='Pune',saved=[6],answers={'Embedded Engineer-2':'Small buffers'});self.assertEqual(self.a.put('/api/state',json=s,headers=self.h).status_code,200);self.assertEqual(self.a.get('/api/state').json,s)
  for bad in ({'target':'Pilot'},{'target':[]},{'city':'x'*61},{'saved':[7]},{'answers':{'Pilot-0':'x'}}):self.assertEqual(self.a.put('/api/state',json={**s,**bad},headers=self.h).status_code,400)
  old={k:v for k,v in s.items() if k not in ('target','city')};self.assertEqual(self.a.put('/api/state',json=old,headers=self.h).status_code,200)
 def test_assets_and_private_files(self):
  r=self.a.get('/');self.assertEqual(r.status_code,200);r.close();r=self.a.get('/backend.js');self.assertEqual(r.status_code,200);r.close();self.assertEqual(self.a.get('/backend/data/careerbridge.sqlite3').status_code,404);self.assertEqual(self.a.get('/../wsgi.py').status_code,404)
 def test_passwords_and_tokens_not_stored_plaintext(self):
  self.register(self.a)
  from backend import core
  with core.connection() as c:
   row=c.execute('SELECT password_hash FROM users').fetchone();self.assertNotIn('example-password',row[0]);token=c.execute('SELECT token_hash FROM sessions').fetchone()[0];self.assertEqual(len(token),64)
if __name__=='__main__':unittest.main()
