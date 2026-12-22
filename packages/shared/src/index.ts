export type PlanningPeriod = "daily" | "weekly" | "monthly";
export type SubscriptionPlan = "free" | "plus" | "premium" | "family";
export type DietaryPreference = "balanced" | "high_protein" | "low_carb" | "vegetarian" | "vegan" | "gluten_free";
export interface GroceryList { id: string; ownerId: string; title: string; period: PlanningPeriod; budgetCents: number | null; createdAt: string; }
export interface GroceryListItem { id: string; listId: string; name: string; quantity: number | null; unit: string | null; checked: boolean; }
export interface StorePreference { retailerCode: string; isFavorite: boolean; }
