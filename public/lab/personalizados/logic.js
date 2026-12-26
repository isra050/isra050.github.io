(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.GS_PRINT_LOGIC=api;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const clamp=(n,min,max)=>Math.max(min,Math.min(max,n));
  const money=cents=>'USD '+(cents/100).toFixed(2);
  const quantity=value=>clamp(Math.trunc(Number(value)||1),1,999);
  const productOf=(data,id)=>data.products.find(p=>p.id===id);
  const unitPrice=(data,line)=>productOf(data,line.productId).price;
  const count=lines=>lines.reduce((n,line)=>n+line.quantity,0);
  const total=(data,lines)=>lines.reduce((n,line)=>n+unitPrice(data,line)*line.quantity,0);
  const label=(data,line)=>productOf(data,line.productId).name;
  function normalize(data,lines){
    if(!Array.isArray(lines))return [];
    // Migración del carrito v1: se descartan personalizaciones antiguas.
    return lines.filter(l=>l&&typeof l.id==='string'&&!l.design&&!l.id.startsWith('custom-')&&productOf(data,l.productId)?.colors.includes(l.color)&&data.sizes.includes(l.size)).reduce((out,l)=>add(out,{productId:l.productId,color:l.color,size:l.size,quantity:quantity(l.quantity)}),[]);
  }
  function add(lines,line){
    const id=[line.productId,line.color,line.size].join('|'),n=quantity(line.quantity);
    const found=lines.find(l=>l.id===id);
    return found?lines.map(l=>l.id===id?{...l,quantity:quantity(l.quantity+n)}:l):[...lines,{productId:line.productId,color:line.color,size:line.size,id,quantity:n}];
  }
  function message(data,lines){
    const parts=lines.map(l=>[label(data,l),'Color: '+l.color+' | Talla: '+l.size+' | Cantidad: '+l.quantity,'Subtotal: '+money(unitPrice(data,l)*l.quantity)].join('\n'));
    return ['¡Hola, Galicia Studio! Estoy probando la demo de estampados. Quiero consultar este pedido:',...parts,'Total: '+money(total(data,lines)),'Precios de ejemplo. Por favor confirmen disponibilidad y precio final.'].join('\n\n');
  }
  const wa=(data,msg)=>'https://wa.me/'+data.whatsapp+(msg?'?text='+encodeURIComponent(msg):'');
  function customMessage({product,color,size,quantity:qty,idea}){
    return ['¡Hola, Galicia Studio! Estoy probando la demo de estampados. Quisiera personalizar una prenda.','Prenda: '+product,'Color: '+color,'Talla: '+size,'Cantidad: '+qty,'Mi idea: '+idea,'Enviaré mi diseño en este chat para que puedan revisarlo. ¿Me confirman disponibilidad y cotización?'].join('\n');
  }
  return {clamp,money,quantity,productOf,unitPrice,count,total,label,normalize,add,message,wa,customMessage};
});
