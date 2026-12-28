const assert = require('node:assert/strict')
const html = require('node:fs').readFileSync('index.html','utf8')
const window={}, Option=class{}, elements={}
function element(){
 return {value:'',append(){this.childElementCount=1},replaceChildren(){this.childElementCount=0},insertAdjacentHTML(){},add(){},setAttribute(){},
 set id(k){elements[k]=this},get id(){return Object.keys(elements).find(k=>elements[k]===this)}}
}
const document={createElement:element,getElementById:k=>elements[k]??=element()}
const confirm=()=>true
const script=html.split('<script>')[1].split('</script>')[0]
eval(script+ '\n' + ';('+checks.toString()+')().catch(e=>{console.error(e);process.exitCode=1})')
async function checks(){
 $('demo').onclick()
 assert.equal(cases.length,1)
 assert($('export').disabled)
 $('allowed').checked=$('review').checked=true;render()
 assert(!$('export').disabled)
 assert(!$('preview').textContent.includes('sample@'))
 assert(!$('preview').textContent.includes('가상 자료'))
 const first=current
 add({program:'other',title:'test'})
 assert.equal(cases.length,2)
 show(first)
 assert(!$('allowed').checked)
 assert.equal(parse(pack()).length,2)
 assert.equal(parse(JSON.stringify({format:'bounty-1',lang:'ko',data:first.data})).length,1)
 assert.throws(()=>parse('{"format":"desk-2","cases":[]}'))
 $('search').value='zzz';dashboard();assert.equal($('cards').childElementCount,0)
 $('search').value=''
 const sample=new Blob(['abc'])
 const hash=await digest(sample)
 assert.equal(hash,'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad')
 assert.notEqual(hash,await digest(new Blob(['abcd'])))
 first.proofs.push({alias:'A',hash,size:3})
 assert.equal(parse(pack())[0].proofs[0].hash,hash)
 assert.throws(()=>readProofs([{alias:'A',hash:'bad',size:1}]))
 assert(!mask('Authorization: Bearer token123').includes('token123'))
 const twin=make({...first.data,title:'  '+first.data.title+' '})
 assert(matches(first,twin))
 twin.data.program='Different'
 assert(!matches(first,twin))
 cases.push(twin);twin.parent=first.id
 record(twin,'연결');assert.equal(parse(pack()).find(c=>c.id===twin.id).history.length,1)
 first.parent=twin.id;assert.throws(()=>parse(pack()));first.parent=''
 $('remove').onclick();assert.equal(twin.parent,'')
 const malformed=JSON.parse(pack())
 malformed.cases[0].data.date='2026-02-30'
 assert.throws(()=>parse(JSON.stringify(malformed)))
 assert.throws(()=>parse(JSON.stringify({...malformed,cases:[cases[0],cases[0]]})))
 $('demo').onclick()
 $('allowed').checked=$('review').checked=true
 $('asset').value='changed'
 edit({target:$('asset')})
 assert(!$('allowed').checked&&!$('review').checked)
 $('editor').onchange({target:$('asset')})
 assert(current.history[0].action.includes('대상 자산'))
 $('lang').value='en';render()
 assert($('preview').textContent.includes('Expected result'))
 const rectangles=[]
 canvas.getBoundingClientRect=()=>({left:0,top:0,width:100,height:100})
 canvas.width=canvas.height=200
 canvas.setPointerCapture=()=>{}
 canvas.getContext=()=>({fillRect:(...args)=>rectangles.push(args)})
 canvas.onpointerdown({isPrimary:true,clientX:80,clientY:80})
 canvas.onpointerup({isPrimary:true,clientX:20,clientY:20})
 assert.deepEqual(rectangles,[[40,40,121,121]])
 console.log('PASS · workspace, import, review, masking, evidence, links, history, canvas geometry')
}
