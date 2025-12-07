import { getDb } from '@/lib/mongo';
import { cookies } from 'next/headers';

export async function POST() {
  try {
    const cookieStore = await cookies();
    const userEmail = cookieStore.get('userEmail')?.value;

    if (!userEmail) {
      return Response.json({ data: 'not_logged_in' }, { status: 401 });
    }

    const db = await getDb();
    const cart = db.collection('shopping_cart');
    const orders = db.collection('Orders');
    const products = db.collection('products');

    // get cart items
    const items = await cart.find({ username: userEmail }).toArray();

    if (items.length === 0) {
      return Response.json({ data: 'empty_cart' }, { status: 400 });
    }

    // make sure each item has category
    for (const item of items) {
      if (!item.category) {
        const product = await products.findOne({ name: item.name });
        item.category = product?.category ?? 'unknown';
      }
    }

    // calculate total
    const total = items.reduce((sum, item) => {
      const priceNum = Number(item.price);
      const qty = item.quantity ?? 1;
      if (isNaN(priceNum)) return sum;
      return sum + priceNum * qty;
    }, 0);

    // create order document
    const order = {
      username: userEmail,
      items,
      total: Number(total.toFixed(2)),
      createdAt: new Date(),
    };

    const result = await orders.insertOne(order);

    // empty cart
    await cart.deleteMany({ username: userEmail });

    return Response.json({
      data: 'success',
      orderId: result.insertedId,
      email: userEmail,
      items,
      total: order.total,
      createdAt: order.createdAt,
    });
  } catch (err) {
    console.error('checkout error:', err);
    return Response.json({ data: 'error' }, { status: 500 });
  }
}
