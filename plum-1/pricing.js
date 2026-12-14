const fields = [...document.querySelectorAll('input')]
const output = document.querySelector('output')
const price = document.querySelector('#price')
const number = new Intl.NumberFormat('en-US')
const packs = [...document.querySelectorAll('tbody tr')].reverse().map(row => ({
  row, size:Number(row.cells[0].textContent.replaceAll(',','')),
  cost:Number(row.cells[1].textContent.slice(1))
}))

// Each larger pack replaces ten smaller ones at a discount.
// Compare rounding up at this size with covering the remainder in smaller packs.
function quote(needed, i=0){
  const {size,cost} = packs[i]
  const whole = Math.floor(needed/size)
  const count = Math.ceil(needed/size)
  const option = {cost:count*cost, count, index:i}
  if(i===packs.length-1 || whole===count) return option
  const rest = quote(needed%size,i+1)
  if(whole*cost+rest.cost>=option.cost) return option
  return {cost:whole*cost+rest.cost, count:whole+rest.count,index:whole?i:rest.index}
}
function parse(field){
  const value=field.value.trim()
  return /^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value)?Number(value.replaceAll(',','')):0
}
function update(){
  const total=parse(fields[0])*parse(fields[1])
  packs.forEach(p=>p.row.classList.remove('best'))
  if(!total || !Number.isSafeInteger(total)){
    output.value='—'
    price.textContent=total?'Enter smaller values.':'Enter positive whole numbers.'
    return
  }
  const plan=quote(total)
  packs[plan.index].row.classList.add('best')
  output.value=number.format(total)
  price.textContent='$'+number.format(plan.cost)+' for '+(plan.count===1?'one pack':number.format(plan.count)+' packs')
}
for(const field of fields){
  field.oninput=update
  field.onfocus=()=>{field.value=field.value.replaceAll(',','');field.select()}
  field.onblur=()=>{if(parse(field)) field.value=number.format(parse(field))}
}
update()
