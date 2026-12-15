"use strict";
const $ = id => document.getElementById(id);
const db = window.softinaSupabase;
let catalog = [];
function safe(v){return String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function toast(message,error=false){const el=$("toast");if(!el){alert(message);return;}el.textContent=message;el.classList.add("show");el.style.background=error?"#9b1c1c":"#176b45";setTimeout(()=>el.classList.remove("show"),3000);}
function fromRow(r){
    return {
        id:r.id,
        legacyId:r.legacy_id,
        name:r.name,
        type:r.type,
        category:r.category||"other",
        categoryName:r.category_name||r.category||"Other",
        shortDescription:r.short_description||"",
        description:r.description||"",
        price:r.price==null?null:Number(r.price),
        oldPrice:r.old_price==null?null:Number(r.old_price),
        discount:r.discount,
        size:r.size||"",
        stockStatus:r.stock_status||"Available",
        image:r.image_url||"",
        featured:!!r.featured,
        isNew:!!r.is_new,
        available:r.available!==false,
        quantity:r.quantity||0,
        sortOrder:r.sort_order||0
    };
}
// PRODUCT IMAGE UPLOAD
let selectedProductImage = null;

function setupProductImageUpload(){

    const imageField = $("productImage");

    if(!imageField || $("productImageFile")) return;

    const wrapper = document.createElement("div");

    wrapper.style.cssText = "margin-top:12px;";

    wrapper.innerHTML = `
        <label for="productImageFile">
            Upload New Product Image
        </label>

        <input
            type="file"
            id="productImageFile"
            accept="image/*"
            style="display:block;margin:10px 0;"
        >

        <img
            id="productImagePreview"
            style="display:none;width:160px;height:160px;
            object-fit:cover;border-radius:8px;margin-top:10px;"
        >

        <small id="productImageMessage">
            Select an image from your device.
        </small>
    `;

    imageField.insertAdjacentElement("afterend",wrapper);

    $("productImageFile").addEventListener("change",function(){

        const file=this.files[0];

        selectedProductImage=file||null;

        if(!file) return;

        if(!file.type.startsWith("image/")){
            toast("Please select a valid image.",true);
            this.value="";
            selectedProductImage=null;
            return;
        }

        if(file.size>5*1024*1024){
            toast("Image must not exceed 5MB.",true);
            this.value="";
            selectedProductImage=null;
            return;
        }

        const preview=$("productImagePreview");

        preview.src=URL.createObjectURL(file);
        preview.style.display="block";

        $("productImageMessage").textContent=
            "Selected: "+file.name;

    });
}

async function uploadProductImage(existingImage=""){

    if(!selectedProductImage){
        return $("productImage").value.trim() || existingImage || null;
    }

    const file=selectedProductImage;

    const safeName=file.name.replace(/[^a-zA-Z0-9._-]/g,"_");

    const filePath=
        "products/"+Date.now()+"-"+crypto.randomUUID()+"-"+safeName;

    const {error}=await db.storage
        .from("softina-products")
        .upload(filePath,file,{
            cacheControl:"3600",
            upsert:false,
            contentType:file.type
        });

    if(error) throw error;

    const {data}=db.storage
        .from("softina-products")
        .getPublicUrl(filePath);

    if(!data?.publicUrl){
        throw Error("Could not generate product image URL.");
    }

    return data.publicUrl;
}
function toRow(p){return {legacy_id:p.legacyId||null,name:p.name,type:p.type,category:p.category,category_name:p.categoryName,short_description:p.shortDescription,description:p.description,price:p.price,old_price:p.oldPrice,discount:p.discount,size:p.size,stock_status:p.stockStatus||"Available",image_url:p.image,featured:!!p.featured,is_new:!!p.isNew,available:p.available!==false,quantity:Number(p.quantity||0),sort_order:Number(p.sortOrder||0),metadata:{legacy_id:p.legacyId||null}};}
async function verifyAdmin(){if(!db){location.replace("admin-login.html");throw Error("Supabase client missing");}const {data,error}=await db.auth.getSession();const user=data?.session?.user;if(error||!user){location.replace("admin-login.html");throw Error("Admin login required");}const {data:role,error:roleError}=await db.from("user_roles").select("role").eq("user_id",user.id).maybeSingle();if(roleError||role?.role!=="admin"){await db.auth.signOut();location.replace("admin-login.html");throw Error("Admin role required");}}
async function loadCatalog(){const {data,error}=await db.from("products").select("*").order("sort_order",{ascending:true}).order("created_at",{ascending:true});if(error)throw error;catalog=(data||[]).map(fromRow);render();}
function categoryName(value){const s=$("productCategory");const o=s&&Array.from(s.options).find(x=>x.value===String(value));return o?o.textContent.trim():String(value||"Other");}
function resetForm(){

    $("productForm")?.reset();

    if($("productId")) $("productId").value="";

    if($("formTitle"))
        $("formTitle").textContent="Add New Product";

    selectedProductImage=null;

    if($("productImagePreview")){
        $("productImagePreview").src="";
        $("productImagePreview").style.display="none";
    }

    if($("productImageMessage")){
        $("productImageMessage").textContent=
            "Select an image from your device.";
    }

    $("productFormSection")?.classList.remove("active");
}
function showForm(p=null){resetForm();if(p){$("formTitle").textContent="Edit Product / Service";$("productId").value=p.id;$("productName").value=p.name;$("productType").value=p.type;$("productCategory").value=p.category;$("productPrice").value=p.price??"";$("productOldPrice").value=p.oldPrice??"";$("productSize").value=p.size;$("stockStatus").value=p.stockStatus;$("productImage").value=p.image;if($("productImageFile")){
    $("productImageFile").value="";
}

selectedProductImage=null;

if($("productImagePreview")){
    $("productImagePreview").src=p.image||"";
    $("productImagePreview").style.display=
        p.image?"block":"none";
}$("shortDescription").value=p.shortDescription;$("productDescription").value=p.description;$("productAvailable").checked=p.available;$("productFeatured").checked=p.featured;$("productNew").checked=p.isNew;}$("productFormSection")?.classList.add("active");$("productFormSection")?.scrollIntoView({behavior:"smooth",block:"start"});}
function render(){const body=$("productsTableBody");if(!body)return;const q=($("searchProduct")?.value||"").toLowerCase().trim();const rows=catalog.filter(p=>[p.name,p.categoryName,p.shortDescription].some(v=>String(v||"").toLowerCase().includes(q)));body.innerHTML=rows.map(p=>`<tr><td>${safe(p.legacyId||p.id)}</td><td><img class="manager-product-image" src="${safe(p.image)}" alt="" onerror="this.style.display='none'"></td><td>${safe(p.name)}</td><td>${safe(p.categoryName)}</td><td>${p.type==="service"?"Service":"Product"}</td><td>${p.price==null?"Price on request":"₦"+p.price.toLocaleString("en-NG")}</td><td>${p.available?safe(p.stockStatus):"Unavailable"}</td><td><button type="button" data-edit="${safe(p.id)}">Edit</button> <button type="button" data-delete="${safe(p.id)}">Delete</button></td></tr>`).join("");if($("totalProducts"))$("totalProducts").textContent=catalog.length;if($("totalPhysicalProducts"))$("totalPhysicalProducts").textContent=catalog.filter(p=>p.type!=="service").length;if($("totalServices"))$("totalServices").textContent=catalog.filter(p=>p.type==="service").length;if($("totalFeatured"))$("totalFeatured").textContent=catalog.filter(p=>p.featured).length;}
function exportJSON(){const blob=new Blob([JSON.stringify(catalog,null,2)],{type:"application/json"});const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="softina-products.json";a.click();URL.revokeObjectURL(a.href);}
$("addProductBtn")?.addEventListener("click",()=>showForm());$("closeFormBtn")?.addEventListener("click",resetForm);$("cancelProductBtn")?.addEventListener("click",resetForm);$("searchProduct")?.addEventListener("input",render);$("exportJsonBtn")?.addEventListener("click",exportJSON);$("generateJsBtn")?.addEventListener("click",()=>toast("Supabase is now the live catalogue. Use Export JSON for a backup."));
$("importJsonInput")?.addEventListener("change",async e=>{const file=e.target.files?.[0];if(!file)return;try{const list=JSON.parse(await file.text());if(!Array.isArray(list))throw Error("JSON must contain an array");if(!confirm(`Import ${list.length} records into Supabase? Existing items will be kept; matching legacy IDs will be updated.`))return;for(const [i,x] of list.entries()){const legacy=String(x.id??x.legacyId??"");const payload=toRow({legacyId:legacy,name:x.name||"Unnamed Product",type:x.type==="service"?"service":"product",category:x.category||"other",categoryName:x.categoryName||x.category||"Other",shortDescription:x.shortDescription||"",description:x.description||"",price:x.price===""?null:x.price,oldPrice:x.oldPrice===""?null:x.oldPrice,discount:x.discount??null,size:x.size||"",stockStatus:x.stockStatus||"Available",image:x.image||"images/products/product-1.jpg",featured:!!x.featured,isNew:!!x.isNew,available:x.available!==false,sortOrder:i});const {data:existing}=await db.from("products").select("id").eq("legacy_id",legacy).maybeSingle();let req=db.from("products");const result=existing?await req.update(payload).eq("id",existing.id):await req.insert(payload);if(result.error)throw result.error;}await loadCatalog();toast("Import completed. Existing matching records were updated.");}catch(err){toast("Import failed: "+err.message,true);}finally{e.target.value="";}});
$("productForm")?.addEventListener("submit",async e=>{e.preventDefault();const id=$("productId").value;const priceText=$("productPrice").value.trim(),oldText=$("productOldPrice").value.trim();const price=priceText===""?null:Number(priceText),oldPrice=oldText===""?null:Number(oldText);if(!$("productName").value.trim()){toast("Enter a product or service name.",true);return;}if([price,oldPrice].some(v=>v!==null&&(!Number.isFinite(v)||v<0))){toast("Enter valid non-negative prices.",true);return;}const existing=catalog.find(p=>String(p.id)===String(id));const p={legacyId:existing?.legacyId||null,name:$("productName").value.trim(),type:$("productType").value==="service"?"service":"product",category:$("productCategory").value,categoryName:categoryName($("productCategory").value),shortDescription:$("shortDescription").value.trim(),description:$("productDescription").value.trim(),price,oldPrice,discount:null,size:$("productSize").value.trim(),stockStatus:$("stockStatus").value,image:existing?.image||$("productImage").value.trim(),featured:$("productFeatured").checked,isNew:$("productNew").checked,available:$("productAvailable").checked,sortOrder:existing?.sortOrder??catalog.length};const btn=e.submitter;if(btn)btn.disabled=true;tryp.image=await uploadProductImage(existing?.image||"");

const payload=toRow(p);{const result=existing?await db.from("products").update(payload).eq("id",existing.id):await db.from("products").insert(payload);if(result.error)throw result.error;await loadCatalog();resetForm();toast(existing?"Item updated in Supabase.":"Item added to Supabase.");}catch(err){toast("Could not save: "+err.message,true);}finally{if(btn)btn.disabled=false;}});
$("productsTableBody")?.addEventListener("click",async e=>{const edit=e.target.closest("[data-edit]"),del=e.target.closest("[data-delete]");if(edit){const p=catalog.find(x=>String(x.id)===edit.dataset.edit);if(p)showForm(p);}if(del){const p=catalog.find(x=>String(x.id)===del.dataset.delete);if(p&&confirm(`Delete "${p.name}" permanently from Supabase?`)){const {error}=await db.from("products").delete().eq("id",p.id);if(error)toast("Delete failed: "+error.message,true);else{await loadCatalog();toast("Item deleted from Supabase.");}}}});
setupProductImageUpload();(async()=>{try{await verifyAdmin();await loadCatalog();}catch(e){console.error(e);if(!String(e.message).includes("Admin"))toast("Could not load products: "+e.message,true);}})();
