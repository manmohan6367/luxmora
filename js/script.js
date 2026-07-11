// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { getDatabase, ref, set, onValue } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-database.js";

// Your web app's Firebase configuration
const firebaseConfig = {
    apiKey: "AIzaSyC279ypIuAmFa63B3Z0OQ9dVB8Zq_Sh1B8",
    authDomain: "luxmora-8a155.firebaseapp.com",
    projectId: "luxmora-8a155",
    storageBucket: "luxmora-8a155.firebasestorage.app",
    messagingSenderId: "594320840480",
    appId: "1:594320840480:web:527ab8f89986473d9a6945",
    measurementId: "G-JFKB7MVE4X"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getDatabase(app);

// Base Hardcoded Static Catalog
const staticProducts = [
    {
        id: "p_1",
        name: "Premium Italian Statuario Marble",
        seller: "RK Marble World",
        price: "380",
        category: "featured",
        image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: "p_2",
        name: "Pure Makrana White Marble",
        seller: "Bhandari Marble World",
        price: "240",
        category: "latest",
        image: "https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: "p_3",
        name: "Kishangarh Premium Jet Black Granite",
        seller: "A One Marble",
        price: "120",
        category: "latest",
        image: "https://images.unsplash.com/photo-1595428774223-ef52624120d2?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: "p_4",
        name: "Luxury Calacatta Gold Marble",
        seller: "RK Marble World",
        price: "450",
        category: "featured",
        image: "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?auto=format&fit=crop&w=600&q=80"
    },
    {
        id: "p_5",
        name: "Royal Cream Onyx Slab",
        seller: "Bhandari Marble World",
        price: "180",
        category: "latest",
        image: "https://images.unsplash.com/photo-1505691938895-1758d7feb511?auto=format&fit=crop&w=600&q=80"
    }
];

window.products = [...staticProducts];

// Firebase Array Anti-Duplication Loop Sync Engine
onValue(ref(db, 'products'), (snapshot) => {
    const data = snapshot.val();
    if (data) {
        const fbProducts = Object.values(data);
        window.products = [...staticProducts, ...fbProducts];
    } else {
        window.products = [...staticProducts];
    }
    
    if (typeof window.applyAdvancedFilters === 'function') {
        window.applyAdvancedFilters(); 
    }
    if (typeof window.renderMyListedStones === 'function' && sessionStorage.getItem('current_logged_seller')) {
        window.renderMyListedStones();
    }
});

// GLOBAL SESSION ROUTER STATE
let loggedSeller = JSON.parse(sessionStorage.getItem('current_logged_seller')) || null;

// ================= SIDEBAR & SEARCH FILTER LOGIC =================
window.applyAdvancedFilters = function() {
    const searchBarElement = document.getElementById('searchBar');
    const searchVal = searchBarElement ? searchBarElement.value.toLowerCase() : "";
    
    const materialRadio = document.querySelector('input[name="materialFilter"]:checked');
    const materialVal = materialRadio ? materialRadio.value.toLowerCase() : "";

    const priceRadio = document.querySelector('input[name="priceFilter"]:checked');
    const priceVal = priceRadio ? priceRadio.value : "all";

    renderFilteredProducts(searchVal, materialVal, priceVal);
}

window.quickFilterCategory = function(catText) {
    if(document.getElementById('searchBar')) {
        document.getElementById('searchBar').value = catText;
        window.applyAdvancedFilters();
    }
}

function renderFilteredProducts(searchKeyword, materialKeyword, priceRange) {
    const listingsContainer = document.getElementById('dynamic-listings');
    const featuredContainer = document.getElementById('dynamic-featured');
    if (!listingsContainer && !featuredContainer) return;

    if (listingsContainer) listingsContainer.innerHTML = '';
    if (featuredContainer) featuredContainer.innerHTML = '';

    window.products.forEach(product => {
        const pName = product.name ? product.name.toLowerCase() : "";
        const pSeller = product.seller ? product.seller.toLowerCase() : "";

        const matchesSearch = pName.includes(searchKeyword) || pSeller.includes(searchKeyword);
        const matchesMaterial = materialKeyword === "" || materialKeyword === "all" || pName.includes(materialKeyword);
        
        let matchesPrice = true;
        const price = parseInt(product.price) || 0;
        if (priceRange === 'low') matchesPrice = price < 150;
        else if (priceRange === 'mid') matchesPrice = price >= 150 && price <= 250;
        else if (priceRange === 'high') matchesPrice = price > 250;

        if (matchesSearch && matchesMaterial && matchesPrice) {
            const safeSeller = (product.seller || "Premium Seller").replace(/'/g, "\\'");
            const safeName = (product.name || "Stone Slab").replace(/'/g, "\\'");
            const safePrice = product.price || "0";

            // 🟢 CARD STRUCTURE WITH PACKED CLASSES & SEPARATE WRAPPERS
            const cardTemplate = `
                <div class="product-card">
                    <div class="card-img-wrapper">
                        <img src="${product.image}" alt="${product.name}" onerror="this.src='https://placehold.co/600x400?text=Premium+Slab'">
                    </div>
                    <div class="card-text-content">
                        <h3>${product.name || 'Premium Slab'}</h3>
                        <p class="seller-name">Seller : ${product.seller || 'Unknown'}</p>
                        <h4>₹${product.price || '0'} / sq.ft</h4>
                    </div>
                    <div class="card-btn-container">
                        <button class="open-inquiry-btn" onclick="openLeadBox('${safeSeller}', '${safeName}')">View Product / Enquire</button>
                        <button class="whatsapp-btn" onclick="sendWhatsAppInquiry('${safeName}', '${safeSeller}', '${safePrice}')">
                            <span>💬</span> WhatsApp Quote
                        </button>
                    </div>
                </div>
            `;

            if (product.category === 'latest') {
                if (listingsContainer) listingsContainer.insertAdjacentHTML('beforeend', cardTemplate);
            } else {
                if (featuredContainer) featuredContainer.insertAdjacentHTML('beforeend', cardTemplate);
            }
        }
    });
}

// ================= POPUP MODAL ENGINE =================
const modal = document.getElementById('inquiryModal');
const closeModal = document.getElementById('closeModal');

window.openLeadBox = function(seller, stoneName) {
    if (modal) {
        modal.style.display = "block";
        document.getElementById('targetSeller').value = seller;
        document.getElementById('targetStone').value = stoneName;
    }
}
if (closeModal) {
    closeModal.onclick = function() { modal.style.display = "none"; }
}

// ================= DASHBOARD SYSTEM =================
window.renderDashboard = function() {
    if (!loggedSeller) {
        const currentPath = window.location.pathname;
        if (currentPath.includes('dashboard.html')) {
            alert('Please login or register a new seller account first!');
            window.location.href = 'auth.html';
        }
        return;
    }

    if(document.getElementById('welcomeSeller')) {
        document.getElementById('welcomeSeller').innerText = `Studio: ${loggedSeller.company}`;
    }
    if(document.getElementById('sellerName')) {
        document.getElementById('sellerName').value = loggedSeller.company;
    }

    if (!loggedSeller.wallet) loggedSeller.wallet = 0;
    if (!loggedSeller.tier) loggedSeller.tier = "Free Seller";
    if (!loggedSeller.unlockedLeads) loggedSeller.unlockedLeads = [];

    if(document.getElementById('walletBal')) document.getElementById('walletBal').innerText = loggedSeller.wallet;
    if(document.getElementById('currentTier')) document.getElementById('currentTier').innerText = loggedSeller.tier;

    window.renderSellerLeads();
    window.renderMyListedStones();
}

function updateDashboardSession() {
    sessionStorage.setItem('current_logged_seller', JSON.stringify(loggedSeller));
    let sellers = JSON.parse(localStorage.getItem('luxmora_sellers')) || [];
    sellers = sellers.map(s => s.id === loggedSeller.id ? loggedSeller : s);
    localStorage.setItem('luxmora_sellers', JSON.stringify(sellers));
    window.renderDashboard();
}

window.addDummyMoney = function() {
    loggedSeller.wallet = (parseInt(loggedSeller.wallet) || 0) + 500;
    alert('₹500 added to your account wallet successfully!');
    updateDashboardSession();
}

window.upgradeTier = function(tierType) {
    const cost = tierType === 'Silver' ? 999 : 2499;
    const targetPlanName = tierType === 'Silver' ? "Silver Premium Plan" : "Gold VIP Plan";

    if (loggedSeller.tier === targetPlanName) {
        alert(`Aapka account pehle se hi ${targetPlanName} par active hai!`);
        return;
    }

    if (parseInt(loggedSeller.wallet) >= cost) {
        loggedSeller.wallet -= cost;
        loggedSeller.tier = targetPlanName;
        
        alert(`🎉 Payment Successful!\nPlan Upgraded to: ${targetPlanName}\nAmount Deducted: ₹${cost}`);
        updateDashboardSession();
    } else {
        alert(`❌ Payment Failed: Wallet balance kam hai!\n\n${targetPlanName} ke liye ₹${cost} chahiye.\nKripya pehle 'Recharge Wallet' button par click karke funds add karein.`);
    }
}

// ================= CLEAN WHATSAPP LEADS ENGINE =================
window.renderSellerLeads = function() {
    const container = document.getElementById('sellerLeadsContainer');
    if (!container) return;
    container.innerHTML = '';

    const currentLeads = JSON.parse(localStorage.getItem('luxmora_leads')) || [];
    const myLeads = currentLeads.filter(l => l.sellerCompany === loggedSeller.company);

    if(myLeads.length === 0) {
        container.innerHTML = `<p style="color:#888; text-align:center; padding:20px;">No inquiries received yet for your stones.</p>`;
        return;
    }

    myLeads.forEach(lead => {
        const isGold = loggedSeller.tier && loggedSeller.tier.includes('Gold');
        const isUnlocked = loggedSeller.unlockedLeads && loggedSeller.unlockedLeads.includes(lead.id);

        let contactDisplay = `Contact: XXXXX-XX${String(lead.id).slice(-2)}`;
        let actionButton = `<button class="unlock-btn" onclick="unlockLeadProcess(${lead.id})" style="cursor:pointer; background:#b8860b; color:white; padding:8px 12px; border:none; border-radius:4px;">Unlock Contact (₹100)</button>`;

        if (isGold || isUnlocked || loggedSeller.company === "Bhandari Marble World") {
            const qtyStr = lead.qty || "Requirement";
            const waText = encodeURIComponent(`Hello ${lead.buyerName}, main Luxmora platform se baat kar raha hoon. Aapki ${qtyStr} ${lead.stoneName} ki inquiry mili thi.`);
            contactDisplay = `📞 <strong>Phone:</strong> ${lead.buyerPhone || '9876543210'}`;
            actionButton = `<a href="https://wa.me/91${lead.buyerPhone || '9876543210'}?text=${waText}" target="_blank" style="background:#25D366; color:white; text-decoration:none; padding:10px 15px; border-radius:5px; font-weight:bold; display:inline-block;">💬 Chat on WhatsApp</a>`;
        }

        container.innerHTML += `
            <div class="lead-card" style="margin-bottom:15px; padding:15px; background:#f9f9f9; border-radius:8px; border-left:4px solid #b8860b; display:flex; justify-content:space-between; align-items:center; box-shadow: 0 2px 4px rgba(0,0,0,0.02);">
                <div style="text-align:left;">
                    <h4 style="color:#b8860b; margin:0 0 5px 0;">Stone: ${lead.stoneName}</h4>
                    <p style="margin:4px 0; font-size:14px;"><strong>Buyer:</strong> ${lead.buyerName} | <strong>Qty:</strong> ${lead.qty || 'Standard'}</p>
                    <p style="font-size:13px; color:#666; margin:4px 0;">"${lead.msg || 'Looking for premium slabs.'}"</p>
                    <p style="margin:5px 0 0 0; font-size:14px; color:#2d3748;">${contactDisplay}</p>
                </div>
                <div>${actionButton}</div>
            </div>
        `;
    });
}

window.unlockLeadProcess = function(leadId) {
    if (parseInt(loggedSeller.wallet) >= 100) {
        loggedSeller.wallet -= 100;
        if(!loggedSeller.unlockedLeads) loggedSeller.unlockedLeads = [];
        loggedSeller.unlockedLeads.push(leadId);
        updateDashboardSession();
        alert('🎉 Lead unlocked successfully! Contact info is now visible.');
    } else {
        alert('❌ Wallet balance low! Lead unlock karne ke liye ₹100 chahiye. Kripya wallet recharge karein.');
    }
}

window.renderMyListedStones = function() {
    const container = document.getElementById('myStonesContainer');
    if (!container) return;
    container.innerHTML = '';

    const myStones = window.products.filter(p => p.seller === loggedSeller.company);

    if (myStones.length === 0) {
        container.innerHTML = `<p style="color:#888; padding: 10px;">You haven't uploaded any stones yet.</p>`;
        return;
    }

    myStones.forEach(product => {
        container.innerHTML += `
            <div class="product-card" style="width:220px; padding:10px; box-shadow:none; border:1px solid #eee; background:white; border-radius:8px; display:inline-block; margin-right:10px; vertical-align:top;">
                <div class="card-img-wrapper" style="height:140px; overflow:hidden; border-radius:6px;">
                    <img src="${product.image}" alt="${product.name}" style="width:100%; height:100%; object-fit:cover;" onerror="this.src='https://placehold.co/300x200?text=Stone'">
                </div>
                <h4 style="font-size:14px; margin:5px 0; text-align:left;">${product.name}</h4>
                <p style="font-size:13px; color:#b8860b; font-weight:bold; text-align:left; margin:0;">₹${product.price} / sq.ft</p>
            </div>
        `;
    });
}

// Catalog Product Form Handler
const dashboardProductForm = document.getElementById('productForm');
if (dashboardProductForm) {
    dashboardProductForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const stoneId = "p_" + Date.now();
        const newStone = {
            id: stoneId,
            name: document.getElementById('stoneName').value,
            seller: loggedSeller.company,
            price: document.getElementById('stonePrice').value,
            image: document.getElementById('stoneImage').value || "https://placehold.co/600x400?text=Premium+Slab",
            category: document.getElementById('stoneCategory').value,
            material: "Marble" 
        };
        
        try {
            const productRef = ref(db, 'products/' + stoneId);
            set(productRef, newStone).then(() => {
                alert('🎉 Success: Catalog entry published to Firebase Marketplace!');
                dashboardProductForm.reset();
                if(document.getElementById('sellerName')) {
                    document.getElementById('sellerName').value = loggedSeller.company;
                }
            });
        } catch(err) {
            console.error("Firebase upload error: ", err);
        }
    });
}

// Input listener for Real-time filtration
const searchInput = document.getElementById('searchBar');
if (searchInput) {
    searchInput.addEventListener('input', () => window.applyAdvancedFilters());
}

// ================= DATA BACKUP & RESTORE SYSTEM =================
window.exportLuxmoraData = function() {
    const backupData = {
        products: localStorage.getItem('luxmora_products'),
        leads: localStorage.getItem('luxmora_leads'),
        sellers: localStorage.getItem('luxmora_sellers')
    };
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(backupData));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", "luxmora_database_backup.json");
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    alert('Data Backup File downloaded!');
}

window.importLuxmoraData = function(input) {
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function() {
        try {
            const importedData = JSON.parse(reader.result);
            if(importedData.products) localStorage.setItem('luxmora_products', importedData.products);
            if(importedData.leads) localStorage.setItem('luxmora_leads', importedData.leads);
            if(importedData.sellers) localStorage.setItem('luxmora_sellers', importedData.sellers);
            alert('Database Restored Successfully! Page will now reload.');
            window.location.reload();
        } catch(err) {
            alert('Error importing file. Make sure it is a valid backup JSON!');
        }
    };
    reader.readAsText(file);
}

// ================= WHATSAPP DIRECT MESSAGE REDIRECT LOGIC =================
window.sendWhatsAppInquiry = function(stoneName, sellerName, stonePrice) {
    let sellerNumbers = {
        "RK Marble World": "919876543210", 
        "Bhandari Marble World": "919876543211",
        "A One Marble": "919876543212"
    };

    let targetNumber = sellerNumbers[sellerName] || "919876543210"; 

    let greeting = "Ram Ram ji! 🙏\n\n";
    let message = `${greeting}Main *Luxmora Stone Hub* portal se aaya hoon aur mujhe aapka stone pasand aaya hai:\n\n`;
    message += `📦 *Variety:* ${stoneName}\n`;
    message += `🏪 *Store:* ${sellerName}\n`;
    message += `💰 *Wholesale Rate:* ₹${stonePrice} / sq.ft\n\n`;
    message += `Kripya mujhe is stock ki fresh images aur delivery/loading ke baare mein jankari share karein!`;

    let encodedMessage = encodeURIComponent(message);
    let whatsAppLink = `https://wa.me/${targetNumber}?text=${encodedMessage}`;

    window.open(whatsAppLink, '_blank');
};

// Kickstart rendering on Load
document.addEventListener('DOMContentLoaded', function() {
    window.applyAdvancedFilters();
    window.renderDashboard();
});