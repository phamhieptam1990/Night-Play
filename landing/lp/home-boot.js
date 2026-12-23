/* Trang chủ vi + en, chạy đồng bộ trong <head>: theme + cỡ chữ + lớp js-reveal, và PWA đã cài thì vào thẳng /play/. */
/* giao diện sáng/tối + cỡ chữ (khoá ng-rp-fs dùng chung với Ngoại Ngữ) + lớp js-reveal (hiện dần) chỉ khi được phép */
try{var t=localStorage.getItem("theme")}catch(e){}
var R=document.documentElement;R.dataset.theme=t==="dark"||t==="light"||t==="glass"?t:(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
try{var f=parseInt(localStorage.getItem("ng-rp-fs"),10),S=[.92,1,1.15,1.3,1.5];if(f>=0&&f<S.length){R.style.setProperty("--ng-fs",S[f]);R.dataset.ngFs=f}
if("IntersectionObserver" in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches)R.classList.add("js-reveal")}catch(e){}
/* PWA đã cài (start_url cũ "/" trên iOS/Android bản cũ): vào thẳng hub, trừ khi có ?landing=1 (liên kết "Giới thiệu" từ app) */
try{if(!/[?&]landing=1(&|$)/.test(location.search)&&(matchMedia("(display-mode: standalone), (display-mode: fullscreen)").matches||navigator.standalone))location.replace("/play/")}catch(e){}
