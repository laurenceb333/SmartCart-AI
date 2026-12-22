import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { findDemoRecipe } from "@/lib/demo-recipes";

const RequestSchema = z.object({
  dish: z.string().trim().min(2).max(120),
  servings: z.number().int().min(1).max(12).default(2)
});

export async function POST(request: NextRequest) {
  try {
    const body = RequestSchema.parse(await request.json());

    // Demo-first implementation: deterministic recipe catalogue works without credentials.
    // Replace/extend this branch with a server-side model call after OPENAI_API_KEY is configured.
    const recipe = findDemoRecipe(body.dish, body.servings);
    if (!recipe) {
      return NextResponse.json({
        error: "Recipe not found in the demo catalogue.",
        supportedExamples: ["chicken tacos", "chicken stir fry", "spaghetti bolognese", "salmon rice bowl"]
      }, { status: 404 });
    }
    return NextResponse.json({ recipe, source: "demo-catalogue", isEstimate: true });
  } catch {
    return NextResponse.json({ error: "Invalid request. Provide a dish and 1–12 servings." }, { status: 400 });
  }
}
