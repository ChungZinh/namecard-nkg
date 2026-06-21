      const maps = {
        vpdd_hcm: "https://maps.app.goo.gl/uQuTCqnWFgjm7BBY8",
        vpdd_hn: "https://maps.app.goo.gl/mF7VvQuXwYGT3QiQ8",
        main_plant: "https://maps.app.goo.gl/Zi4rGYHPZFVbMkn5A",
        plant_1: "https://maps.app.goo.gl/hRNoNo1rJfeXwmR8A",
        plant_nkpm: "https://maps.app.goo.gl/V8AXMysRSrtuGQvZ8",
        plant_mp: "https://maps.app.goo.gl/ZVbUg4hcJYbzk2T58",
        plant_cl: "https://maps.app.goo.gl/JLJ3ArEs9DoyMdth9",
      };
      let currentUser = null;

      const translations = {
        vi: {
          email: "Email",
          phone: "Điện thoại",
          website: "Website",
          factories: "Nhà máy sản xuất",
          offices: "Văn phòng đại diện",
        },
        en: {
          email: "Email",
          phone: "Phone",
          website: "Website",
          factories: "Manufacturing Plants",
          offices: "Representative Offices",
        },
      };
      async function loadUser() {
        // Lấy id từ URL
        const params = new URLSearchParams(window.location.search);
        const id = params.get("id");

        if (!id) return;

        // Đọc file excel
        const response = await fetch("./data/users_data.xlsm");
        const arrayBuffer = await response.arrayBuffer();

        const workbook = XLSX.read(arrayBuffer);

        const sheet = workbook.Sheets[workbook.SheetNames[0]];

        const users = XLSX.utils.sheet_to_json(sheet);

        // Tìm user
        const user = users.find((x) => String(x.id) === String(id));


        if (!user) {
          document.querySelector(".hero-card").innerHTML =
            "<h2>Không tìm thấy người dùng</h2>";
          return;
        }

        // Đổ dữ liệu
        document.getElementById("avatar").src = "./assets/" + user.avatar;
        document.getElementById("name").innerText = user.name;
        document.getElementById("role").innerText = user.role;

        document.getElementById("email").innerText = user.email;
        document.getElementById("phone").innerText = user.phone;

        if (user.linkedin && user.linkedin.trim() !== "") {
          const linkedinLink = document.getElementById("linkedinLink");

          linkedinLink.href = user.linkedin;

          linkedinLink.innerText = user.linkedin.replace(
            /^https?:\/\/(www\.)?linkedin\.com\/in\//,
            "",
          );
        } else {
          document.getElementById("linkedinItem").style.display = "none";
        }

        if (!user) return;

        // Gán cho biến toàn cục
        currentUser = user;

        console.log("Loaded user:", currentUser);
      }

      function openMap(url) {
        window.open(url, "_blank");
      }

      function downloadVCard() {
        if (!currentUser) {
          alert("Không có dữ liệu người dùng");
          return;
        }

        const vcard = `BEGIN:VCARD
VERSION:3.0
FN:${currentUser.name}
TITLE:${currentUser.role}
TEL;TYPE=CELL:${currentUser.phone}
EMAIL:${currentUser.email}
URL:${currentUser.url}
END:VCARD`;

        const blob = new Blob([vcard], {
          type: "text/vcard;charset=utf-8",
        });

        const url = URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = `${currentUser.name}.vcf`;

        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);

        setTimeout(() => {
          URL.revokeObjectURL(url);
        }, 1000);
      }

      function changeLanguage(lang) {
        localStorage.setItem("lang", lang);

        document
          .querySelectorAll(".lang-btn")
          .forEach((btn) => btn.classList.remove("active"));

        if (lang === "vi") {
          document.querySelectorAll(".lang-btn")[0].classList.add("active");
        } else {
          document.querySelectorAll(".lang-btn")[1].classList.add("active");
        }

        // TODO: đổi nội dung sang tiếng Việt hoặc tiếng Anh
      }

      loadUser();