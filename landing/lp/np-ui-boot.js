/* Chạy đồng bộ trong <head> của trang kiểu trang chủ (không phải trang chủ): theme sáng/tối/kính + cỡ chữ (khoá ng-rp-fs) + lớp js-reveal. */
try{var t=localStorage.getItem("theme")}catch(e){}
var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"||t==="glass"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}}catch(e){}
/* hiện dần (.rv của home-base.css) cho trang kiểu trang chủ có dùng .rv */
try{if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}
