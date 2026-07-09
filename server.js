import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());

// ================= SMTP =================
const transporter = nodemailer.createTransport({
  host: process.env.MAIL_HOST,
  port: Number(process.env.MAIL_PORT),
  secure: false,
  auth: {
    user: process.env.MAIL_USER,
    pass: process.env.MAIL_PASS,
  },
});

// ================= Kiểm tra SMTP =================
transporter.verify((error) => {
  if (error) {
    console.log("❌ SMTP Error:");
    console.log(error);
  } else {
    console.log("✅ Đã kết nối Brevo thành công!");
  }
});

// ======================================================
// API KHÁCH ĐẶT HÀNG
// ======================================================
app.post("/api/order", async (req, res) => {

  console.log("======================================");
  console.log("📦 Đã nhận đơn hàng mới");
  console.log(req.body);
  console.log("======================================");

  const order = req.body;

  try {

    // ================= Email cho Admin =================
    await transporter.sendMail({

      from: '"EasyShop" <thanhtruc21052006@gmail.com>',

      to: "thanhtruc21052006@gmail.com",

      subject: `🛒 Đơn hàng mới ${order.id}`,

      html: `
        <h2>📦 Có đơn hàng mới</h2>

        <p><b>Mã đơn:</b> ${order.id}</p>

        <p><b>Khách hàng:</b> ${order.customerName}</p>

        <p><b>Email:</b> ${order.customerEmail}</p>

        <p><b>SĐT:</b> ${order.customerPhone}</p>

        <p><b>Địa chỉ:</b> ${order.customerAddress}</p>

        <p><b>Ghi chú:</b> ${order.customerNotes || "Không có"}</p>

        <p><b>Tổng tiền:</b> ${order.total.toLocaleString()} VNĐ</p>

        <hr>

        <h3>Sản phẩm</h3>

        <ul>
          ${order.items
            .map(
              item => `
                <li>
                  ${item.productName}
                  - SL: ${item.quantity}
                  - ${item.price.toLocaleString()}đ
                </li>
              `
            )
            .join("")}
        </ul>
      `
    });

    // ================= Email cho Khách =================
    await transporter.sendMail({

      from: '"EasyShop" <thanhtruc21052006@gmail.com>',

      to: order.customerEmail,

      subject: "🎉 Đặt hàng thành công",

      html: `
  <h2>🎉 Cảm ơn bạn đã đặt hàng tại EasyShop ❤️</h2>

  <p>Xin chào <b>${order.customerName}</b>,</p>

  <p>Đơn hàng của bạn đã được ghi nhận thành công.</p>

  <hr>

  <p><b>Mã đơn:</b> ${order.id}</p>

  <p><b>Sản phẩm:</b></p>

  <ul>
    ${order.items
      .map(
        item => `
          <li>
            ${item.productName} <b>x${item.quantity}</b>
          </li>
        `
      )
      .join("")}
  </ul>

  <p><b>Tổng tiền:</b> ${order.total.toLocaleString()} VNĐ</p>

  <hr>

  <h3 style="color:orange;">🟡 Trạng thái đơn hàng: Chờ xác nhận</h3>

  <p>Shop sẽ xác nhận đơn hàng trong thời gian sớm nhất.</p>

  <br>

  <p>❤️ Cảm ơn bạn đã mua sắm tại EasyShop!</p>
`
    });

    console.log("✅ Đã gửi email Admin");
    console.log("✅ Đã gửi email Khách");

    res.status(200).json({
      success: true
    });

  } catch (err) {

    console.error("Lỗi gửi email COMPLETED:", err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});

// ======================================================
// API XÁC NHẬN ĐƠN HÀNG
// ======================================================
app.post("/api/order/confirm", async (req, res) => {

  const order = req.body;

  try {

    await transporter.sendMail({

      from: '"EasyShop" <thanhtruc21052006@gmail.com>',

      to: order.customerEmail,

      subject: `✅ Đơn hàng ${order.id} đã được xác nhận`,

      html: `
  <h2>🎉 Đơn hàng của bạn đã được xác nhận</h2>

  <p>Xin chào <b>${order.customerName}</b>,</p>

  <p>Đơn hàng của bạn đã được cửa hàng xác nhận và đang chuẩn bị để giao.</p>

  <hr>

  <p><b>Mã đơn:</b> ${order.id}</p>

  <p><b>Sản phẩm:</b></p>

  <ul>
    ${order.items
      .map(
        item => `
          <li>
            ${item.productName} <b>x${item.quantity}</b>
          </li>
        `
      )
      .join("")}
  </ul>

  <p><b>Tổng tiền:</b> ${order.total.toLocaleString()} VNĐ</p>

  <hr>

  <h3 style="color:green;">🟢 Trạng thái đơn hàng: Đã xác nhận</h3>

  <p>📦 Đơn hàng đang được chuẩn bị. Chúng tôi sẽ sớm bàn giao cho đơn vị vận chuyển.</p>

  <br>

  <p>❤️ Cảm ơn bạn đã mua sắm tại EasyShop!</p>
`
    });

    console.log("✅ Đã gửi email xác nhận");

    res.json({
      success: true
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});
// ======================================================
// API ĐANG GIAO HÀNG
// ======================================================
app.post("/api/order/delivering", async (req, res) => {

  const order = req.body;

  try {

    await transporter.sendMail({

      from: '"EasyShop" <thanhtruc21052006@gmail.com>',

      to: order.customerEmail,

      subject: `🚚 Đơn hàng ${order.id} đang được giao`,

      html: `
        <h2>🚚 Đơn hàng đang được giao</h2>

        <p>Xin chào <b>${order.customerName}</b>,</p>

        <p>Đơn hàng của bạn đã được bàn giao cho đơn vị vận chuyển.</p>

        <hr>

        <p><b>Mã đơn:</b> ${order.id}</p>

        <p><b>Sản phẩm:</b></p>

        <ul>
          ${order.items.map(item => `
            <li>${item.productName} <b>x${item.quantity}</b></li>
          `).join("")}
        </ul>

        <p><b>Tổng tiền:</b> ${order.total.toLocaleString()} VNĐ</p>

        <hr>

        <h3 style="color:#0ea5e9;">
          🚚 Trạng thái: Đang giao hàng
        </h3>

        <p>Vui lòng để ý điện thoại để nhận hàng.</p>

        <br>

        <p>❤️ EasyShop cảm ơn bạn đã mua sắm!</p>
      `
    });

    console.log("✅ Đã gửi email đang giao");

    res.json({
      success: true
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }
  // ======================================================
// API GIAO HÀNG THÀNH CÔNG
// ======================================================
app.post("/api/order/completed", async (req, res) => {

  const order = req.body;

  try {

    await transporter.sendMail({

      from: '"EasyShop" <thanhtruc21052006@gmail.com>',

      to: order.customerEmail,

      subject: `⭐ Đơn hàng ${order.id} đã được giao thành công`,

      html: `
        <h2>🎉 Giao hàng thành công!</h2>

        <p>Xin chào <b>${order.customerName}</b>,</p>

        <p>EasyShop rất vui vì đơn hàng của bạn đã được giao thành công.</p>

        <hr>

        <p><b>Mã đơn:</b> ${order.id}</p>

        <p><b>Sản phẩm:</b></p>

        <ul>
          ${order.items.map(item => `
            <li>
              ${item.productName} <b>x${item.quantity}</b>
            </li>
          `).join("")}
        </ul>

        <p><b>Tổng tiền:</b> ${order.total.toLocaleString()} VNĐ</p>

        <hr>

        <h3 style="color:green;">
          ⭐ Trạng thái: Đã giao thành công
        </h3>

        <p>Cảm ơn bạn đã tin tưởng và mua sắm tại EasyShop.</p>

        <p>Hy vọng sẽ tiếp tục được phục vụ bạn trong những đơn hàng tiếp theo. ❤️</p>

        <br>

        <p>
  Nếu hài lòng với sản phẩm, hãy để lại đánh giá để giúp cửa hàng ngày càng phát triển nhé!
</p>

${order.items.map(item => `
  <p style="margin:18px 0;">
    <b>${item.productName}</b><br>

    <a
      href="http://localhost:3000/?product=${item.productId}&order=${order.id}"
      style="
        display:inline-block;
        margin-top:8px;
        padding:12px 24px;
        background:#ff9800;
        color:white;
        text-decoration:none;
        border-radius:8px;
        font-weight:bold;">
      ★★★★★ Đánh giá ${item.productName}
    </a>
  </p>
`).join("")}


      `
    });

    console.log("✅ Đã gửi email giao hàng thành công");

    res.json({
      success: true
    });

  } catch (err) {

    console.log(err);

    res.status(500).json({
      success: false,
      error: err.message
    });

  }

});

});

// ======================================================
// KHỞI ĐỘNG SERVER
// ======================================================
app.listen(5000, () => {
  console.log("🚀 Server chạy tại http://localhost:5000");
});