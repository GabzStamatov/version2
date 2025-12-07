import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const name = searchParams.get('name');
    const price = searchParams.get('price'); // can stay string

    console.log('putInCart API:', name, price);

    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return Response.json({ data: 'not_logged_in' }, { status: 401 });
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');

    // 🔹 look up product to get image + category
    const products = db.collection('products');
    const product = await products.findOne({ name });

    const image = product?.image ?? null;
    const category = product?.category ?? 'unknown';

    // upsert cart item with quantity, image, category
    await cart.updateOne(
      { username: userEmail, name },
      {
        $set: {
          price,
          image,
          category,
          username: userEmail,
        },
        $inc: { quantity: 1 },
      },
      { upsert: true }
    );

    return Response.json({ data: 'inserted' });
  } catch (err) {
    console.error('putInCart error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
