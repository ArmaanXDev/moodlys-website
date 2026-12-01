"use client";

import { Accordion } from "@/components/ui/Accordion";
import type { Product } from "@/lib/config/product";

const INGREDIENTS_LINE =
  "Cocoa Mass (43%), Cocoa Butter (15%), Coffee (5%), Maltitol, Sunflower Lecithin (INS 322).";

export function IngredientsNutritionAccordion({ product }: { product: Product }) {
  return (
    <div className="border-t border-cocoa/10 pt-2">
      <p className="mb-3 text-xs leading-6 text-cocoa/65">
        No added sugar · sweetened with maltitol (polyol). Added sugars 0.00 g per serving as on pack.
        Polyols may have a laxative effect.
      </p>
      <Accordion title="Ingredients">
        <p>{INGREDIENTS_LINE}</p>
        <p className="text-xs leading-6 text-cocoa/55">{product.ingredients.text}</p>
      </Accordion>

      <Accordion title="Nutritional information">
        <p>{product.nutrition.text}</p>
        <div className="overflow-x-auto rounded-sm border border-cocoa/10 bg-cream">
          <table className="min-w-[32rem] w-full text-left text-sm text-cocoa">
            <thead>
              <tr className="border-b border-cocoa/15">
                <th className="px-3 py-3 pr-4 font-medium">Nutrient</th>
                <th className="py-2 pr-4 font-medium">Per 100 g</th>
                <th className="py-2 pr-4 font-medium">
                  Per serving ({product.nutritionTable.servingSize})
                </th>
                <th className="py-2 font-medium">% RDA</th>
              </tr>
            </thead>
            <tbody>
              {product.nutritionTable.rows.map((row) => (
                <tr key={row.nutrient} className="border-b border-cocoa/10">
                  <td className="py-2 pr-4">{row.nutrient}</td>
                  <td className="py-2 pr-4">{row.per100g}</td>
                  <td className="py-2 pr-4">{row.perServing}</td>
                  <td className="py-2">{row.rda}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="text-xs leading-6 text-cocoa/55">{product.nutritionTable.note}</p>
      </Accordion>

      <Accordion title="Allergens & storage">
        <div className="space-y-4">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-gold">Allergens</p>
            <p className="mt-2 whitespace-pre-line">{product.allergens.text}</p>
          </div>
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-gold">Storage</p>
            <p className="mt-2 whitespace-pre-line">{product.storage.text}</p>
          </div>
        </div>
      </Accordion>

      <Accordion title="Compliance">
        <p>FSSAI licence {product.fssaiLicense}</p>
        <p className="text-xs leading-6 text-cocoa/55">
          Licensed food business. Pack claims and labels on the physical product govern compliance.
        </p>
      </Accordion>

      <Accordion title="Shipping & returns">
        <p>Below 4 bars, delivery is calculated from your PIN.</p>
        <p className="text-sm">
          <a className="text-gold underline underline-offset-4" href="/shipping-policy">
            Shipping policy
          </a>
          {" · "}
          <a className="text-gold underline underline-offset-4" href="/returns">
            Returns
          </a>
          {" · "}
          <a className="text-gold underline underline-offset-4" href="/terms">
            Terms
          </a>
        </p>
      </Accordion>
    </div>
  );
}