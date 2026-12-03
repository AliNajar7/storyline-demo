window.InitUserScripts = function()
{
var player = GetPlayer();
var object = player.object;
var once = player.once;
var addToTimeline = player.addToTimeline;
var setVar = player.SetVar;
var getVar = player.GetVar;
var update = player.update;
var pointerX = player.pointerX;
var pointerY = player.pointerY;
var showPointer = player.showPointer;
var hidePointer = player.hidePointer;
var slideWidth = player.slideWidth;
var slideHeight = player.slideHeight;
var getKeyDown = player.getKeyDown;
var keydown = player.keydown;
var keyup = player.keyup;
window.Script1 = function()
{
  (function () {
  var player = GetPlayer();

  // قراءة المتغيرات من Storyline
  var learnerName = String(player.GetVar("Learner_Name") || "").trim();
  var learnerEmail = String(player.GetVar("Learner_Email") || "").trim();
  var rawPhone = String(player.GetVar("Learner_Phone") || "").trim();
  var obj1Passed = Boolean(player.GetVar("Obj1_Passed"));
  var obj2Passed = Boolean(player.GetVar("Obj2_Passed"));
  var preScore = Number(player.GetVar("Pre_Score") || 0);
  var postScore = Number(player.GetVar("Post_Score") || 0);
  var maxScore = Number(player.GetVar("Max_Score") || 20);
  var passStatus = String(player.GetVar("Pass_Status") || "").trim();
  var remedialSlides = String(player.GetVar("Remedial_Slides") || "").trim();
  var learnerRating = Number(player.GetVar("Learner_Rating") || 5);

  // تنظيف رقم الواتساب: إزالة أي رموز أو مسافات أو بادئة 00 أو +
  var cleanPhone = rawPhone.replace(/[^\d]/g, "");
  if (cleanPhone.indexOf("00") === 0) {
    cleanPhone = cleanPhone.substring(2);
  }

  // استنتاج حالة اجتياز كل هدف بشكل واضح لـ n8n و Gemini
  var obj1Status = obj1Passed ? "متقن" : "يحتاج معالجة";
  var obj2Status = obj2Passed ? "متقن" : "يحتاج معالجة";
  var effectiveRemedial = remedialSlides !== "" ? remedialSlides : "لا توجد — أتقن جميع الأهداف";

  // حزمة البيانات المرسلة إلى n8n Webhook
  var payload = {
    learner_name: learnerName,
    learner_email: learnerEmail,
    learner_phone: cleanPhone,
    learner_phone_raw: rawPhone,
    pre_score: preScore,
    post_score: postScore,
    max_score: maxScore,
    improvement: postScore - preScore,
    pass_status: passStatus,
    obj1_passed: obj1Passed,
    obj1_status: obj1Status,
    obj2_passed: obj2Passed,
    obj2_status: obj2Status,
    remedial_slides: effectiveRemedial,
    learner_rating: learnerRating
  };

  // استبدل الرابط التالي برابط Production Webhook الخاص بك في n8n
  var webhookUrl = "https://alinajar.app.n8n.cloud/webhook/aa082916-ff1f-43e0-b1ec-b72b77d8f4eb";

  player.SetVar("Send_Status", "جاري الإرسال...");

  fetch(webhookUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  })
    .then(function (response) {
      if (!response.ok) {
        throw new Error("HTTP status " + response.status);
      }
      player.SetVar("Send_Status", "تم الإرسال بنجاح");
    })
    .catch(function (error) {
      console.error("n8n webhook error:", error);
      player.SetVar("Send_Status", "تعذر الإرسال — تحقق من الاتصال وأعد المحاولة");
    });
})();
}

};
