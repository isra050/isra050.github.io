(function(root,factory){const data=factory();if(typeof module==='object'&&module.exports)module.exports=data;else root.GS_PRINT_DATA=data;})(typeof globalThis!=='undefined'?globalThis:this,function(){
  const colors=[
    ['Blanco','#FFFFFF'],['Negro','#07060A'],['Crema','#D8CAB0'],['Rosado','#E5C1B3'],['Beige','#C1B0A0'],['Oliva','#5A6148'],['Mostaza','#9A7038'],['Azul grisáceo','#8B98A8'],['Azul marino','#03304E'],['Rojo','#D14A5E'],['Marrón','#564636'],['Lila','#C5B7D6']
  ].map(([name,hex])=>({name,hex}));
  return {
    whatsapp:'584221118407',instagram:'https://www.instagram.com/galiciastud.io/',
    map:'https://galiciastudio.com',
    sizes:['S','M','L','XL'],colors,
    // Importes de ejemplo en centavos de USD. Editar aquí.
    products:[
      {id:'oversize',category:'franelas',name:'Franela oversize',description:'Algodón Jersey, cuello en rib y costura reforzada.',price:1200,colors:colors.map(c=>c.name),defaultColor:'Negro',photos:{Negro:'tee-cutout.webp'},tintBase:'tee-texture.webp'},
      {id:'hoodie',category:'hoodies',name:'Hoodie',description:'Algodón terry. Consulta los demás colores disponibles.',price:2500,colors:['Crema'],defaultColor:'Crema',photos:{Crema:'hoodie-crema.webp'}},
      {id:'ferrari',category:'disenos',name:'Ferrari',description:'Franela oversize con diseño Ferrari.',price:1700,colors:['Negro'],defaultColor:'Negro',photos:{Negro:'ferrari.webp'}},
      {id:'luister',category:'disenos',name:'Luister La Voz',description:'Franela estampada. El diseño de referencia varía según el color.',price:1800,colors:['Negro','Blanco'],defaultColor:'Negro',photos:{Negro:'luister-negro.webp',Blanco:'luister-blanco.webp'}}
    ],
    categories:[{id:'todo',label:'Todo'},{id:'franelas',label:'Franelas'},{id:'hoodies',label:'Hoodies'},{id:'disenos',label:'Diseños'}],
    works:[
      {src:'work-marabu.webp',label:'Franelas para marcas',alt:'Franelas personalizadas de Marabú Design en tres colores'},
      {src:'mayor.webp',label:'Uniformes personalizados',alt:'Detalle de polo negro estampado para un negocio'},
      {src:'ferrari.webp',label:'Estampados de colección',alt:'Detalle de la franela Ferrari'},
      {src:'work-luister3.webp',label:'Diseños Luister La Voz',alt:'Arte publicado de una franela Luister La Voz negra'},
      {src:'work-luister5.webp',label:'Diseños Luister La Voz',alt:'Otro diseño publicado de la colección Luister La Voz'}
    ]
  };
});
