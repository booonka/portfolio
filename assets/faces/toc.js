(function(){var t=document.querySelector('.Page_toc__DWNI4'),f=document.querySelector('.Page_caseSection__WQbO1');if(!t||!f)return;
var L=[].slice.call(t.querySelectorAll('a')),S=L.map(function(a){return document.getElementById(a.getAttribute('href').slice(1))});
function u(){var on=f.getBoundingClientRect().top<=110;t.classList.toggle('on',on);var c=0;S.forEach(function(s,i){if(s&&s.getBoundingClientRect().top<=140)c=i});L.forEach(function(a,i){a.classList.toggle('cur',i===c)})}
addEventListener('scroll',u,{passive:true});addEventListener('resize',u);u()})();
