(function () {
  "use strict";

  let danhSach = Array.isArray(window.PERSONNEL_DATA)
    ? window.PERSONNEL_DATA.map(function (x) {
        return Object.assign({}, x);
      })
    : [];
  let idTiepTheo =
    danhSach.reduce(function (m, n) {
      return Math.max(m, n.id || 0);
    }, 0) + 1;

  let dangSuaId = null;
  let tuKhoaTimKiem = "";

  var tbody = document.getElementById("bang-body");
  var form = document.getElementById("form-nhan-su");
  var modal = document.getElementById("modal-nhan-su");
  var tieuDeModal = document.getElementById("modal-tieu-de");
  var inpHoTen = document.getElementById("hoTen");
  var inpEmail = document.getElementById("email");
  var inpSdt = document.getElementById("soDienThoai");
  var selViTri = document.getElementById("viTri");
  var errHoTen = document.getElementById("err-hoTen");
  var errEmail = document.getElementById("err-email");
  var errSdt = document.getElementById("err-soDienThoai");
  var errViTri = document.getElementById("err-viTri");
  var errGioiTinh = document.getElementById("err-gioiTinh");
  var inpTimKiem = document.getElementById("tim-kiem");
  var btnMoThem = document.getElementById("btn-them-moi");
  var btnDongModal = document.getElementById("btn-dong-modal");
  var btnHuy = document.getElementById("btn-huy");
  var btnTim = document.getElementById("btn-tim");

  function locTheoTuKhoa() {
    if (!tuKhoaTimKiem) return danhSach;
    var q = tuKhoaTimKiem.toLowerCase().trim();
    return danhSach.filter(function (n) {
      return (
        (n.hoTen && n.hoTen.toLowerCase().indexOf(q) !== -1) ||
        (n.email && n.email.toLowerCase().indexOf(q) !== -1) ||
        (n.soDienThoai && String(n.soDienThoai).indexOf(q) !== -1) ||
        (n.viTri && n.viTri.toLowerCase().indexOf(q) !== -1)
      );
    });
  }

  function veBang() {
    var ds = locTheoTuKhoa();
    tbody.innerHTML = "";
    if (ds.length === 0) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        '<td colspan="6" class="table-empty">Không có dữ liệu phù hợp.</td>';
      tbody.appendChild(tr);
      return;
    }
    ds.forEach(function (n, i) {
      var tr = document.createElement("tr");
      tr.innerHTML =
        "<td>" +
        (i + 1) +
        "</td>" +
        "<td>" +
        escapeHtml(n.hoTen) +
        "</td>" +
        "<td>" +
        escapeHtml(n.email) +
        "</td>" +
        "<td>" +
        escapeHtml(n.soDienThoai) +
        "</td>" +
        "<td>" +
        escapeHtml(n.viTri) +
        "</td>" +
        '<td class="cell-actions">' +
        '<button type="button" class="btn-edit" data-id="' +
        n.id +
        '">Sửa</button>' +
        '<button type="button" class="btn-delete" data-id="' +
        n.id +
        '">Xoá</button>' +
        "</td>";
      tbody.appendChild(tr);
    });

    tbody.querySelectorAll(".btn-edit").forEach(function (btn) {
      btn.addEventListener("click", function () {
        moSua(parseInt(btn.getAttribute("data-id"), 10));
      });
    });
    tbody.querySelectorAll(".btn-delete").forEach(function (btn) {
      btn.addEventListener("click", function () {
        xoa(parseInt(btn.getAttribute("data-id"), 10));
      });
    });
  }

  function escapeHtml(s) {
    if (s == null) return "";
    var d = document.createElement("div");
    d.textContent = s;
    return d.innerHTML;
  }

  function xoaBangLoi() {
    errHoTen.textContent = "";
    errEmail.textContent = "";
    errSdt.textContent = "";
    errViTri.textContent = "";
    errGioiTinh.textContent = "";
  }

  function kiemTraHopLe() {
    xoaBangLoi();
    var ok = true;

    var hoTen = (inpHoTen.value || "").trim();
    if (!hoTen) {
      errHoTen.textContent = "Không được để trống họ tên.";
      ok = false;
    } else if (hoTen.length > 30) {
      errHoTen.textContent = "Họ tên tối đa 30 ký tự.";
      ok = false;
    }

    var email = (inpEmail.value || "").trim();
    var reEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email) {
      errEmail.textContent = "Không được để trống email.";
      ok = false;
    } else if (!reEmail.test(email)) {
      errEmail.textContent = "Email không đúng định dạng.";
      ok = false;
    }

    var sdt = (inpSdt.value || "").replace(/\D/g, "");
    if (!inpSdt.value || !inpSdt.value.trim()) {
      errSdt.textContent = "Không được để trống số điện thoại.";
      ok = false;
    } else if (sdt.length !== 10) {
      errSdt.textContent = "Số điện thoại phải đúng 10 chữ số.";
      ok = false;
    }

    var viTri = selViTri.value;
    if (!viTri) {
      errViTri.textContent = "Vui lòng chọn vị trí.";
      ok = false;
    }

    var gioiTinh = form.querySelector('input[name="gioiTinh"]:checked');
    if (!gioiTinh) {
      errGioiTinh.textContent = "Vui lòng chọn giới tính.";
      ok = false;
    }

    return ok;
  }

  function moModal() {
    modal.classList.add("is-open");
    document.body.style.overflow = "hidden";
  }

  function dongModal() {
    modal.classList.remove("is-open");
    document.body.style.overflow = "";
    dangSuaId = null;
    form.reset();
    xoaBangLoi();
  }

  function moThemMoi() {
    dangSuaId = null;
    tieuDeModal.textContent = "Thêm nhân sự mới";
    form.reset();
    xoaBangLoi();
    moModal();
    inpHoTen.focus();
  }

  function moSua(id) {
    var n = danhSach.find(function (x) {
      return x.id === id;
    });
    if (!n) return;
    dangSuaId = id;
    tieuDeModal.textContent = "Sửa nhân sự";
    inpHoTen.value = n.hoTen || "";
    inpEmail.value = n.email || "";
    inpSdt.value = n.soDienThoai || "";
    selViTri.value = n.viTri || "";
    var radios = form.querySelectorAll('input[name="gioiTinh"]');
    radios.forEach(function (r) {
      r.checked = r.value === (n.gioiTinh || "");
    });
    xoaBangLoi();
    moModal();
    inpHoTen.focus();
  }

  function xoa(id) {
    if (!confirm("Bạn có chắc chắn muốn xóa nhân sự này?")) return;
    danhSach = danhSach.filter(function (x) {
      return x.id !== id;
    });
    veBang();
  }

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    if (!kiemTraHopLe()) return;

    var hoTen = inpHoTen.value.trim();
    var email = inpEmail.value.trim();
    var sdtDigits = inpSdt.value.replace(/\D/g, "");
    var viTri = selViTri.value;
    var gioiTinh = form.querySelector('input[name="gioiTinh"]:checked').value;

    if (dangSuaId != null) {
      var idx = danhSach.findIndex(function (x) {
        return x.id === dangSuaId;
      });
      if (idx !== -1) {
        danhSach[idx] = {
          id: dangSuaId,
          hoTen: hoTen,
          email: email,
          soDienThoai: sdtDigits,
          viTri: viTri,
          gioiTinh: gioiTinh
        };
      }
    } else {
      danhSach.push({
        id: idTiepTheo++,
        hoTen: hoTen,
        email: email,
        soDienThoai: sdtDigits,
        viTri: viTri,
        gioiTinh: gioiTinh
      });
    }
    dongModal();
    veBang();
  });

  /* HTML5: hiển thị thông báo tiếng Việt khi trình duyệt chặn submit */
  function ganThongBaoTiengViet() {
    inpHoTen.addEventListener("invalid", function (ev) {
      ev.preventDefault();
      if (inpHoTen.validity.valueMissing) {
        errHoTen.textContent = "Không được để trống họ tên.";
      } else if (inpHoTen.validity.tooLong) {
        errHoTen.textContent = "Họ tên tối đa 30 ký tự.";
      }
    });
    inpEmail.addEventListener("invalid", function (ev) {
      ev.preventDefault();
      if (inpEmail.validity.valueMissing) {
        errEmail.textContent = "Không được để trống email.";
      } else if (inpEmail.validity.typeMismatch) {
        errEmail.textContent = "Email không đúng định dạng.";
      }
    });
    inpSdt.addEventListener("invalid", function (ev) {
      ev.preventDefault();
      if (inpSdt.validity.valueMissing) {
        errSdt.textContent = "Không được để trống số điện thoại.";
      } else if (
        inpSdt.validity.patternMismatch ||
        inpSdt.validity.tooShort ||
        inpSdt.validity.tooLong
      ) {
        errSdt.textContent = "Số điện thoại phải đúng 10 chữ số.";
      }
    });
    selViTri.addEventListener("invalid", function (ev) {
      ev.preventDefault();
      errViTri.textContent = "Vui lòng chọn vị trí.";
    });
  }

  inpSdt.addEventListener("input", function () {
    var digits = inpSdt.value.replace(/\D/g, "").slice(0, 10);
    inpSdt.value = digits;
  });

  btnMoThem.addEventListener("click", moThemMoi);
  btnDongModal.addEventListener("click", dongModal);
  btnHuy.addEventListener("click", dongModal);
  modal.addEventListener("click", function (e) {
    if (e.target === modal) dongModal();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && modal.classList.contains("is-open")) {
      dongModal();
    }
  });

  btnTim.addEventListener("click", function () {
    tuKhoaTimKiem = (inpTimKiem.value || "").trim();
    veBang();
  });
  inpTimKiem.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      e.preventDefault();
      tuKhoaTimKiem = (inpTimKiem.value || "").trim();
      veBang();
    }
  });

  ganThongBaoTiengViet();
  veBang();
})();