

<script lang="ts">
  type OrderResponse = {
    orderId: string;
    orderStatus: string;
    paymentStatus: string;
    product: {
      id: string;
      name: string;
      price: number;
    };
    quantity: number;
    lineTotal: number;
    total: number;
  };

  let productId = $state("notebook-001");
  let quantity = $state("1");
  let pending = $state(false);
  let message = $state("");
  let error = $state("");
  let order = $state<OrderResponse | null>(null);

  async function submitOrder(event: SubmitEvent) {
    event.preventDefault();

    const amount = Number(quantity);

    if (!Number.isInteger(amount) || amount < 1 || amount > 99) {
      error = "กรุณากรอกจำนวนเต็มตั้งแต่ 1–99";
      message = "";
      order = null;
      return;
    }

    pending = true;
    message = "กำลังส่งคำสั่งซื้อ...";
    error = "";
    order = null;

    try {
      const response = await fetch("/api/week8/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          productId,
          quantity: amount,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message ?? "ส่งคำสั่งซื้อไม่สำเร็จ");
      }

      order = data as OrderResponse;
      message = "สั่งซื้อสำเร็จ!";
    } catch (err) {
      error =
        err instanceof Error
          ? err.message
          : "เกิดข้อผิดพลาดในการเชื่อมต่อ";
      message = "";
    } finally {
      pending = false;
    }
  }
</script>

<svelte:head>
  <title>Week 8 - Order Form</title>
</svelte:head>

<main>
  <h1>ฟอร์มสั่งซื้อสินค้า</h1>

  <form onsubmit={submitOrder} novalidate>
    <div>
      <label for="product">สินค้า</label>
      <select id="product" bind:value={productId} disabled={pending}>
        <option value="notebook-001">สมุด - 129 บาท</option>
      </select>
    </div>

    <div>
      <label for="quantity">จำนวน (1–99)</label>
      <input
        id="quantity"
        type="number"
        min="1"
        max="99"
        step="1"
        bind:value={quantity}
        disabled={pending}
      />
    </div>

    <button type="submit" disabled={pending}>
      {pending ? "กำลังส่ง..." : "ส่งคำสั่งซื้อ"}
    </button>
  </form>

  <p aria-live="polite" role="status">{message}</p>

  {#if error}
    <p role="alert">{error}</p>
  {/if}

  {#if order}
    <section aria-labelledby="result-heading">
      <h2 id="result-heading">สรุปคำสั่งซื้อ</h2>
      <p>หมายเลขคำสั่งซื้อ: {order.orderId}</p>
      <p>สินค้า: {order.product.name}</p>
      <p>ราคา: {order.product.price} บาท</p>
      <p>จำนวน: {order.quantity}</p>
      <p>ยอดรวม: {order.total} บาท</p>
      <p>สถานะคำสั่งซื้อ: {order.orderStatus}</p>
      <p>สถานะชำระเงิน: {order.paymentStatus}</p>
    </section>
  {/if}
</main>
