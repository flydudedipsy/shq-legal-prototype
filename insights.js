/* Legal Insights preview shared by Our People and the profile pages */
window.SHQ_INSIGHTS=function(el){
  var PUB=[['14th Oct 2026','8 MIN READ','Arbitration vs litigation in Nigeria: Cost and Strategy','A focused comparison of the cost, speed, enforceability and strategic considerations shaping commercial dispute resolution in Nigeria.','pub1'],
    ['3rd Sep 2026','8 MIN READ','How to choose the right law firm for your legal matter','Finding the right legal representation starts with understanding experience, communication style, and the firm’s approach to trusted client care.','pub2'],
    ['22nd Sep 2026','8 MIN READ','Understanding the importance of clear legal strategy','Every legal matter benefits from a well defined strategy built around facts, timing, effective legal planning and desired outcomes.','pub3'],
    ['9th Jun 2026','8 MIN READ','Key considerations before raising capital in Nigeria','From structuring the round to regulatory filings and investor rights, what founders and boards should settle before taking on new capital.','pub4']];
  el.innerHTML='<div class="ip-in"><div class="eyebrow-block" data-rv><div class="rule"></div><span class="eyebrow">LEGAL INSIGHTS</span></div>'+
    '<div class="ip-head" data-rv><h2>Our most recent publications</h2><p>Gain sharp perspectives with our expert insight on critical legal issues shaping industries worldwide.</p></div>'+
    '<div class="ip-grid" data-rg>'+PUB.map(function(p){return '<a href="index.html#insights" class="ip-card" data-rv><div class="im"><img src="img/'+p[4]+'.jpg" alt="" loading="lazy"></div><div class="meta"><span>'+p[0]+'</span><span>'+p[1]+'</span></div><h3>'+p[2]+'</h3><p>'+p[3]+'</p></a>';}).join('')+'</div>'+
    '<a href="index.html#insights" class="btn" data-rv>See all resources '+SHQ.ARROW_NE+'</a></div>';
};
