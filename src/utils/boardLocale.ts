import type { Locale } from './locale';
import type { Localized } from './guidance';
import { localize } from './guidance';
export const boardCategories: Record<string,Localized>={necessidades:['Necessidades','Needs','Necesidades'],sentimentos:['Sentimentos','Feelings','Sentimientos'],pessoas:['Pessoas','People','Personas'],atividades:['Atividades','Activities','Actividades'],respostas:['Respostas','Answers','Respuestas']};
// Canonical keys remain the original pt-BR audio keys. Labels and utterances are translated independently.
const rows: Array<[string,string,string,string,string,string]> = [
 ['Quero água','Quero água','Water','Agua','I want water','Quiero agua'],
 ['Quero comer','Comer','Eat','Comer','I want to eat','Quiero comer'],
 ['Quero ir ao banheiro','Banheiro','Bathroom','Baño','I need to use the bathroom','Quiero ir al baño'],
 ['Quero dormir','Dormir','Sleep','Dormir','I want to sleep','Quiero dormir'],
 ['Preciso de ajuda','Ajuda','Help','Ayuda','I need help','Necesito ayuda'],
 ['Quero parar','Parar','Stop','Parar','I want to stop','Quiero parar'],
 ['Quero mais','Mais','More','Más','I want more','Quiero más'],
 ['Estou feliz','Feliz','Happy','Feliz','I am happy','Estoy feliz'],
 ['Estou triste','Triste','Sad','Triste','I am sad','Estoy triste'],
 ['Estou bravo','Bravo','Angry','Enojado','I am angry','Estoy enojado'],
 ['Estou com medo','Com medo','Scared','Con miedo','I am scared','Tengo miedo'],
 ['Estou com dor','Com dor','In pain','Con dolor','I am in pain','Me duele'],
 ['Estou cansado','Cansado','Tired','Cansado','I am tired','Estoy cansado'],
 ['Mamãe','Mamãe','Mom','Mamá','Mom','Mamá'],
 ['Papai','Papai','Dad','Papá','Dad','Papá'],
 ['Vovó','Vovó','Grandma','Abuela','Grandma','Abuela'],
 ['Vovô','Vovô','Grandpa','Abuelo','Grandpa','Abuelo'],
 ['Professora','Professora','Teacher','Profesora','Teacher','Profesora'],
 ['Amigo','Amigo','Friend','Amigo','Friend','Amigo'],
 ['Quero brincar','Brincar','Play','Jugar','I want to play','Quiero jugar'],
 ['Quero desenhar','Desenhar','Draw','Dibujar','I want to draw','Quiero dibujar'],
 ['Quero música','Música','Music','Música','I want music','Quiero música'],
 ['Quero passear','Passear','Go out','Pasear','I want to go out','Quiero pasear'],
 ['Quero assistir','Assistir','Watch','Ver','I want to watch','Quiero ver'],
 ['Quero colo','Colo','Cuddle','En brazos','I want to be held','Quiero que me abracen'],
 ['Sim','Sim','Yes','Sí','Yes','Sí'],['Não','Não','No','No','No','No'],['Não sei','Não sei','I don’t know','No sé','I don’t know','No sé']
];
const table=new Map(rows.map(r=>[r[0],r]));
export function boardText(key:string,locale:Locale){const row=table.get(key);if(!row)return {label:key,phrase:key};return {label:localize(locale,[row[1],row[2],row[3]]),phrase:localize(locale,[row[0],row[4],row[5]])};}
export function voicesForLocale<T extends {lang:string;voiceURI:string;name:string}>(voices:T[],locale:Locale):T[]{const base=locale.split('-')[0];return [...new Map(voices.filter(v=>v.lang.toLowerCase().split(/[-_]/)[0]===base).map(v=>[v.voiceURI,v])).values()].sort((a,b)=>Number(b.lang.toLowerCase()===locale.toLowerCase())-Number(a.lang.toLowerCase()===locale.toLowerCase())||a.name.localeCompare(b.name,locale));}
