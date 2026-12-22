export type Ingredient = { name: string; quantity: number; unit: string };
export type Recipe = { title: string; servings: number; ingredients: Ingredient[] };

const recipes: Record<string, Ingredient[]> = {
  "chicken tacos": [
    {name:"Chicken thighs",quantity:500,unit:"g"},{name:"Tortillas",quantity:8,unit:"each"},
    {name:"Lettuce",quantity:1,unit:"head"},{name:"Tomatoes",quantity:2,unit:"each"},
    {name:"Shredded cheese",quantity:100,unit:"g"},{name:"Avocado",quantity:1,unit:"each"}
  ],
  "chicken stir fry": [
    {name:"Chicken breast",quantity:450,unit:"g"},{name:"Broccoli",quantity:1,unit:"head"},
    {name:"Bell pepper",quantity:2,unit:"each"},{name:"Carrots",quantity:2,unit:"each"},
    {name:"Soy sauce",quantity:3,unit:"tbsp"},{name:"Rice",quantity:250,unit:"g"}
  ],
  "spaghetti bolognese": [
    {name:"Ground beef",quantity:450,unit:"g"},{name:"Spaghetti",quantity:350,unit:"g"},
    {name:"Tomato sauce",quantity:500,unit:"g"},{name:"Onion",quantity:1,unit:"each"},
    {name:"Garlic",quantity:3,unit:"clove"},{name:"Parmesan",quantity:40,unit:"g"}
  ],
  "salmon rice bowl": [
    {name:"Salmon",quantity:400,unit:"g"},{name:"Rice",quantity:250,unit:"g"},
    {name:"Cucumber",quantity:1,unit:"each"},{name:"Avocado",quantity:1,unit:"each"},
    {name:"Soy sauce",quantity:2,unit:"tbsp"}
  ]
};

export function findDemoRecipe(query: string, servings = 2): Recipe | null {
  const key = query.trim().toLowerCase();
  const source = recipes[key];
  if (!source) return null;
  const factor = Math.max(1, Math.min(12, servings)) / 2;
  return {
    title: key.replace(/\b\w/g, c => c.toUpperCase()),
    servings: Math.max(1, Math.min(12, servings)),
    ingredients: source.map(i => ({...i, quantity: Math.round(i.quantity * factor * 10) / 10}))
  };
}
