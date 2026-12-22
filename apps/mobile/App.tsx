import React, {useState} from "react";
import {SafeAreaView, ScrollView, View, Text, TextInput, Pressable, StyleSheet} from "react-native";
const green="#183d32";
export default function App() {
  const [dish,setDish]=useState("");
  const [items,setItems]=useState(["Chicken thighs","Eggs","Black beans","Brown rice"]);
  const [newItem,setNewItem]=useState("");
  const [message,setMessage]=useState("Search a dish to create a starter shopping list.");
  const [checked,setChecked]=useState<string[]>([]);
  const demos:Record<string,string[]>={"chicken tacos":["Chicken thighs","Tortillas","Lettuce","Tomatoes","Cheese","Avocado"],"chicken stir fry":["Chicken breast","Broccoli","Bell peppers","Carrots","Soy sauce","Rice"],"salmon rice bowl":["Salmon","Rice","Cucumber","Avocado","Soy sauce"]};
  function add(name:string){if(name.trim()){setItems(old=>[...old,name.trim()]);setNewItem("");}}
  function search(){const result=demos[dish.trim().toLowerCase()];if(!result){setMessage("Try chicken tacos, chicken stir fry, or salmon rice bowl.");return;}setItems(old=>[...old,...result.filter(x=>!old.includes(x))]);setMessage(`Ingredients for ${dish} added to your list.`);}
  return <SafeAreaView style={s.safe}><ScrollView contentContainerStyle={s.container}>
    <Text style={s.brand}>🛒 SmartCart AI</Text><Text style={s.sub}>Plan smarter. Shop cheaper. Eat better.</Text>
    <View style={s.hero}><Text style={s.heroTitle}>Your grocery life, organized.</Text><Text style={s.heroText}>Build lists and plan meals.</Text></View>
    <Text style={s.heading}>Shop by dish</Text>
    <TextInput style={s.input} value={dish} onChangeText={setDish} placeholder="e.g. Chicken tacos"/>
    <Pressable style={s.button} onPress={search}><Text style={s.buttonText}>Find ingredients</Text></Pressable>
    <Text style={s.sub}>{message}</Text>
    <Text style={s.heading}>My grocery list</Text>
    <View style={s.row}><TextInput style={[s.input,{flex:1}]} value={newItem} onChangeText={setNewItem} placeholder="Add an item"/><Pressable style={s.add} onPress={()=>add(newItem)}><Text style={s.buttonText}>Add</Text></Pressable></View>
    {items.map((item,i)=><Pressable key={`${item}-${i}`} style={s.item} onPress={()=>setChecked(old=>old.includes(item)?old.filter(x=>x!==item):[...old,item])}><Text style={{fontSize:16}}>{checked.includes(item)?"☑":"☐"}  {item}</Text></Pressable>)}
    <Text style={s.foot}>Starter mobile client · Cloud sync and live AI integration are not yet enabled.</Text>
  </ScrollView></SafeAreaView>;
}
const s=StyleSheet.create({
 safe:{flex:1,background:"#f6f8f6"},container:{padding:20,paddingBottom:50},
 brand:{fontSize:25,fontWeight:"800",color:green},sub:{color:"#68766e",marginTop:5},
 hero:{background:green,padding:22,borderRadius:18,marginTop:22,marginBottom:22},
 heroTitle:{fontSize:25,fontWeight:"800",color:"white"},heroText:{color:"#d4e5db",marginTop:8},
 heading:{fontSize:19,fontWeight:"700",marginTop:18,marginBottom:10,color:"#17221d"},
 input:{background:"white",borderColor:"#dce5df",borderWidth:1,borderRadius:10,padding:12,marginBottom:9},
 button:{background:green,padding:14,borderRadius:10,alignItems:"center",marginBottom:10},
 buttonText:{color:"white",fontWeight:"700"},row:{flexDirection:"row",gap:8,alignItems:"center"},
 add:{background:green,padding:13,borderRadius:10,marginBottom:9},
 item:{paddingVertical:13,borderBottomWidth:1,borderBottomColor:"#e2eae4"},
 foot:{marginTop:25,color:"#68766e",fontSize:12}
});
