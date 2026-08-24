const MONTHLY = 80;

let members = JSON.parse(localStorage.getItem("chandaMembers")) || [
    {
        id: 1,
        name: "Ramesh Kumar",
        mobile: "9876543210",
        due: 80
    },
    {
        id: 2,
        name: "Suresh Kumar",
        mobile: "9876543211",
        due: 0
    },
    {
        id: 3,
        name: "Amit Kumar",
        mobile: "9876543212",
        due: 160
    }
];

function save() {
    localStorage.setItem("chandaMembers", JSON.stringify(members));
}

function money(amount) {
    return "₹" + Number(amount).toLocaleString("en-IN");
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, function (char) {
        return {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        }[char];
    });
}


// =========================
// SEARCH MEMBER
// =========================

document.getElementById("searchBtn").onclick = function () {

    const search = document
        .getElementById("searchInput")
        .value
        .trim()
        .toLowerCase();

    const member = members.find(function (m) {
        return (
            m.name.toLowerCase().includes(search) ||
            m.mobile.includes(search)
        );
    });

    showMember(member);
};


function showMember(member) {

    const result = document.getElementById("memberResult");

    if (!member) {
        result.innerHTML =
            '<p class="muted">Member nahi mila.</p>';
        return;
    }

    const due = Number(member.due || 0);

    result.innerHTML = `
        <div class="member-box">

            <div class="member-top">

                <div>
                    <div class="member-name">
                        ${escapeHtml(member.name)}
                    </div>

                    <div class="muted">
                        ${member.mobile}
                    </div>
                </div>

                <span class="status ${due > 0 ? "pending" : "paid"}">
                    ${due > 0 ? "Payment Pending" : "Paid"}
                </span>

            </div>

            <p class="muted">
                Total payable
            </p>

            <div class="amount">
                ${money(due)}
            </div>

            ${
                due > 0
                    ? `
                    <button class="pay"
                        onclick="payMember(${member.id})">
                        Pay Now via UPI
                    </button>
                    `
                    : `
                    <p class="muted">
                        Koi payment pending nahi hai.
                    </p>
                    `
            }

        </div>
    `;
}


// =========================
// ADMIN PANEL
// =========================

document.getElementById("adminBtn").onclick = function () {

    document
        .getElementById("adminPanel")
        .classList.remove("hidden");

    renderAdmin();
};


document.getElementById("closeAdmin").onclick = function () {

    document
        .getElementById("adminPanel")
        .classList.add("hidden");
};


// =========================
// ADMIN TABLE
// =========================

function renderAdmin() {

    const table = document.getElementById("membersTable");

    document.getElementById("totalMembers").textContent =
        members.length;

    const totalPending = members.reduce(
        function (total, member) {
            return total + Number(member.due || 0);
        },
        0
    );

    document.getElementById("totalDue").textContent =
        money(members.length * MONTHLY);

    document.getElementById("totalPending").textContent =
        money(totalPending);

    document.getElementById("totalPaid").textContent =
        money(
            Math.max(
                0,
                members.length * MONTHLY - totalPending
            )
        );

    const search =
        document
            .getElementById("adminSearch")
            .value
            .toLowerCase();

    const filtered = members.filter(function (member) {

        return (
            member.name.toLowerCase().includes(search) ||
            member.mobile.includes(search)
        );

    });

    table.innerHTML = filtered.map(function (member) {

        return `
            <tr>

                <td>
                    <b>${escapeHtml(member.name)}</b>
                </td>

                <td>
                    ${member.mobile}
                </td>

                <td>
                    ${money(member.due)}
                </td>

                <td>

                    <span class="status ${
                        member.due > 0
                            ? "pending"
                            : "paid"
                    }">

                        ${
                            member.due > 0
                                ? "Pending"
                                : "Paid"
                        }

                    </span>

                </td>

                <td>

                    <button
                        class="small-btn"
                        onclick="markPaid(${member.id})">

                        ${
                            member.due > 0
                                ? "Mark Paid"
                                : "Undo"
                        }

                    </button>

                </td>

            </tr>
        `;

    }).join("");
}


document.getElementById("adminSearch").oninput =
    renderAdmin;


// =========================
// ADD MEMBER
// =========================

document.getElementById("addMemberBtn").onclick =
    function () {

        document
            .getElementById("modal")
            .classList.remove("hidden");

    };


// =========================
// CLOSE ADD MEMBER
// =========================

document.getElementById("addMemberBtn").onclick = function () {

    const modal = document.getElementById("modal");

    modal.classList.remove("hidden");
    modal.style.display = "flex";
};


// =========================
// SAVE MEMBER
// =========================

document.getElementById("saveMember").onclick = function () {

    const name = document.getElementById("newName").value.trim();
    const mobile = document.getElementById("newMobile").value.trim();

    const due = Number(
        document.getElementById("newDue").value || 80
    );

    // Check name
    if (!name) {
        alert("Member name likhiye.");
        return;
    }

    // Check mobile
    if (!mobile) {
        alert("Mobile number likhiye.");
        return;
    }

    // Create member
    const newMember = {
        id: Date.now(),
        name: name,
        mobile: mobile,
        due: due
    };

    // Add member
    members.push(newMember);

    // Save
    save();

    // ⭐ POPUP KO TURANT CLOSE KARO
    const modal = document.getElementById("modal");

    modal.classList.add("hidden");
    modal.style.display = "none";

    // Clear form
    document.getElementById("newName").value = "";
    document.getElementById("newMobile").value = "";
    document.getElementById("newDue").value = "80";

    // Table update baad mein
    try {
        renderAdmin();
    } catch (error) {
        console.log("Admin table update error:", error);
    }

    alert("Member successfully add ho gaya!");
};


// =========================
// MARK PAID
// =========================

function markPaid(id) {

    const member =
        members.find(function (m) {
            return m.id === id;
        });


    if (!member) return;


    if (member.due > 0) {

        member.due = 0;

    } else {

        member.due = MONTHLY;

    }


    save();

    renderAdmin();
}


// =========================
// DEMO PAYMENT
// =========================

function payMember(id) {

    const member = members.find(function (m) {
        return m.id === id;
    });

    if (!member) return;

    const amount = Number(member.due || 0);

    if (amount <= 0) {
        alert("Is member ka koi payment pending nahi hai.");
        return;
    }

    const upiId = "asif26@ybl";

    const upiLink =
        "upi://pay" +
        "?pa=" + encodeURIComponent(upiId) +
        "&pn=" + encodeURIComponent("Mohalla Chanda") +
        "&am=" + encodeURIComponent(amount) +
        "&cu=INR" +
        "&tn=" + encodeURIComponent("Chanda - " + member.name);

    // QR popup
    const qrWindow = document.createElement("div");

    qrWindow.style.cssText = `
        position:fixed;
        inset:0;
        background:rgba(0,0,0,.65);
        display:flex;
        align-items:center;
        justify-content:center;
        z-index:9999;
    `;

    qrWindow.innerHTML = `
        <div style="
            background:white;
            padding:30px;
            border-radius:20px;
            text-align:center;
            width:320px;
            max-width:90%;
        ">

            <h2>Pay Chanda</h2>

            <p>
                Member: <b>${escapeHtml(member.name)}</b>
            </p>

            <h2>₹${amount}</h2>

            <div id="paymentQR"
                style="
                    display:flex;
                    justify-content:center;
                    margin:20px 0;
                ">
            </div>

            <p style="color:#666;">
                Phone se QR scan karke UPI payment karein
            </p>

            <button id="closeQR"
                style="
                    padding:12px 30px;
                    border:0;
                    border-radius:10px;
                    cursor:pointer;
                ">
                Close
            </button>

        </div>
    `;

    document.body.appendChild(qrWindow);

    new QRCode(document.getElementById("paymentQR"), {
        text: upiLink,
        width: 220,
        height: 220
    });

    document.getElementById("closeQR").onclick = function () {
        qrWindow.remove();
    };
}




// Initial dashboard

renderAdmin();