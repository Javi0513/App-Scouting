// Datos 100 % ficticios para la demo.
const POS = {
  f11:{POR:['Portero','Goalkeeper'],LD:['Lateral derecho','Right back'],DFC:['Central','Centre back'],LI:['Lateral izquierdo','Left back'],MC:['Centrocampista','Midfielder'],ED:['Extremo derecho','Right winger'],EI:['Extremo izquierdo','Left winger'],DC:['Delantero','Striker']},
  f7:{POR:['Portero','Goalkeeper'],DEF:['Defensa','Defender'],MC:['Medio','Midfielder'],BAN:['Banda','Wide player'],DC:['Delantero','Forward']},
  sala:{POR:['Portero','Goalkeeper'],CIE:['Cierre','Fixo'],ALA:['Ala','Wing'],PIV:['Pívot','Pivot']}
};
const MOD = {f11:['Fútbol 11','11-a-side'],f7:['Fútbol 7','7-a-side'],sala:['Fútbol sala','Futsal']};
// Cuatro bloques con dos atributos, según sea portero o jugador de campo y la modalidad.
const ATTR = {
  field:{f11:[['Control','First touch'],['Pase','Passing'],['Posicionamiento','Positioning'],['Toma de decisión','Decisions'],['Velocidad','Pace'],['Resistencia','Stamina'],['Competitividad','Competitiveness'],['Concentración','Concentration']],
    f7:[['Control','First touch'],['Regate','Dribbling'],['Desmarque','Movement'],['Toma de decisión','Decisions'],['Velocidad','Pace'],['Coordinación','Coordination'],['Actitud','Attitude'],['Aprendizaje','Learning']],
    sala:[['Control orientado','Directional control'],['Pase bajo presión','Passing under pressure'],['Rotaciones','Rotations'],['Transiciones','Transitions'],['Cambio de ritmo','Change of pace'],['Potencia','Power'],['Intensidad','Intensity'],['Concentración','Concentration']]},
  gk:[['Paradas','Shot stopping'],['Juego de pies','Footwork'],['Colocación','Positioning'],['Salidas','Coming out'],['Reflejos','Reflexes'],['Agilidad','Agility'],['Liderazgo','Leadership'],['Concentración','Concentration']]
};
const FORMATIONS = {
  f11:[['POR',50,92],['LI',13,70],['DFC',36,77],['DFC',64,77],['LD',87,70],['MC',26,48],['MC',50,56],['MC',74,48],['EI',16,22],['DC',50,13],['ED',84,22]],
  f7:[['POR',50,91],['DEF',28,70],['DEF',72,70],['BAN',15,42],['MC',50,48],['BAN',85,42],['DC',50,17]],
  sala:[['POR',50,90],['CIE',50,67],['ALA',17,44],['ALA',83,44],['PIV',50,20]]
};
function seedData(){
  const P=(id,name,mod,pos,born,team,foot,status,base)=>({id,name,mod,pos,born,team,foot,status,base});
  const players=[
    P(1,'Iker Salvatierra','f11','DC',2005,'CD Ribera','D','fichar',8),P(2,'Bruno Azcona','f11','DC',2003,'UD Los Pinos','I','seguir',6),
    P(3,'Unai Berrocal','f11','MC',2004,'Atlético Sierra','D','interesa',7),P(4,'Hugo Carmona','f11','MC',2008,'CF Almendral','D','seguir',7),
    P(5,'Adrián Quesada','f11','DFC',2002,'CD Ribera','D','interesa',7),P(6,'Marc Oliveras','f11','DFC',2006,'UE Marina','I','seguir',6),
    P(7,'Diego Ferrer','f11','POR',2007,'UD Los Pinos','D','interesa',8),P(8,'Samuel Ortega','f11','EI',2009,'CF Almendral','I','seguir',7),
    P(9,'Nico Valbuena','f11','ED',2005,'UE Marina','D','descartado',5),P(10,'Álvaro Peinado','f11','LD',2004,'Atlético Sierra','D','seguir',6),
    P(11,'Leo Manzano','f11','LI',2006,'CD Ribera','I','interesa',7),
    P(12,'Pablo Rincón','f7','DC',2015,'EF Lagunas','D','seguir',8),P(13,'Dani Sobrino','f7','MC',2014,'EF Lagunas','I','interesa',8),
    P(14,'Izan Cuesta','f7','DEF',2015,'CF Almendral','D','seguir',6),P(15,'Mateo Gil','f7','POR',2014,'UE Marina','D','seguir',7),
    P(16,'Rubén Lozano','sala','PIV',2001,'FS Norte','D','fichar',8),P(17,'Javier Montes','sala','ALA',2003,'FS Norte','I','interesa',7),
    P(18,'Eric Pizarro','sala','CIE',1999,'Sala Levante','D','seguir',6),P(19,'Aitor Blanco','sala','POR',2004,'Sala Levante','D','interesa',7),
    P(20,'Cristian Vera','sala','ALA',2007,'FS Puerto','D','seguir',7)
  ];
  const reports=[];
  players.forEach((p,i)=>{
    for(let k=0;k<(p.id%3===0?2:1);k++){
      const v=Array.from({length:8},(_,j)=>Math.max(1,Math.min(10,p.base+((i+j*3+k)%5)-2)));
      reports.push({id:'r'+p.id+'-'+k,player:p.id,scout:(i+k)%2?'Scout A':'Scout B',date:'2026-1'+(1+k)+'-'+String(5+i).padStart(2,'0'),values:v,pot:Math.min(10,p.base+1),
        rec:p.status==='descartado'?'descartado':p.status,notes:'Informe de ejemplo. Destaca en las acciones de su puesto; conviene verlo ante un rival de más nivel.',synced:true});
    }
  });
  const matches=[
    {id:1,date:'2027-01-09',time:'11:00',mod:'f11',home:'CD Ribera',away:'UE Marina',place:'Municipal La Ribera',scout:'Scout A'},
    {id:2,date:'2027-01-09',time:'17:30',mod:'sala',home:'FS Norte',away:'Sala Levante',place:'Pabellón Norte',scout:'Scout B'},
    {id:3,date:'2027-01-10',time:'10:00',mod:'f7',home:'EF Lagunas',away:'CF Almendral',place:'Campo Las Lagunas',scout:''},
    {id:4,date:'2027-01-16',time:'12:00',mod:'f11',home:'Atlético Sierra',away:'UD Los Pinos',place:'La Sierra',scout:''}
  ];
  return {players,reports,matches,club:{name:'Tu Club',color:'#99eb06',crest:''},guided:false,lang:'es',role:'dir'};
}
