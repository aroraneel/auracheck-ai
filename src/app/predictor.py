import numpy as np
import tensorflow as tf
import cv2
import random
from src.detection.face_detector import FaceDetector

ATTR_NAMES = [
    '5_o_Clock_Shadow', 'Arched_Eyebrows', 'Attractive', 'Bags_Under_Eyes',
    'Bald', 'Bangs', 'Big_Lips', 'Big_Nose', 'Black_Hair', 'Blond_Hair',
    'Blurry', 'Brown_Hair', 'Bushy_Eyebrows', 'Chubby', 'Double_Chin',
    'Eyeglasses', 'Goatee', 'Gray_Hair', 'Heavy_Makeup', 'High_Cheekbones',
    'Male', 'Mouth_Slightly_Open', 'Mustache', 'Narrow_Eyes', 'No_Beard',
    'Oval_Face', 'Pale_Skin', 'Pointy_Nose', 'Receding_Hairline', 'Rosy_Cheeks',
    'Sideburns', 'Smiling', 'Straight_Hair', 'Wavy_Hair', 'Wearing_Earrings',
    'Wearing_Hat', 'Wearing_Lipstick', 'Wearing_Necklace', 'Wearing_Necktie', 'Young'
]

class FacePredictor:
    def __init__(self, model_path='models/saved/facecheck_model.keras'):
        print("Loading model...")
        self.model = tf.keras.models.load_model(model_path)
        self.detector = FaceDetector(target_size=(224, 224))
        print("✅ Model loaded!")

    def predict(self, image_path):
        face = self.detector.detect_and_crop(image_path)
        if face is None:
            return {"error": "No face detected in image"}

        landmarks = self.detector.get_landmarks(image_path)
        symmetry = self.detector.calculate_symmetry(landmarks)

        img = face.astype(np.float32) / 255.0
        img = np.expand_dims(img, axis=0)

        predictions = self.model.predict(img, verbose=0)
        attract_score = float(predictions[0][0][0])
        attr_scores   = predictions[1][0]
        age_score     = float(predictions[2][0][0])

        attributes = {ATTR_NAMES[i]: float(attr_scores[i]) for i in range(len(ATTR_NAMES))}
        features   = self._get_feature_breakdown(attributes, symmetry)
        overall    = self._calculate_overall(attract_score, symmetry, features)

        return {
            "overall_score":  round(overall * 10, 2),
            "attractiveness": round(attract_score * 10, 2),
            "symmetry":       round(symmetry * 10, 2),
            "age_group":      self._get_age_group(age_score),
            "features":       features,
            "attributes":     attributes,
        }

    def _get_feature_breakdown(self, attrs, symmetry):
        def calibrate(raw, min_val=2.5, max_val=8.5):
            # Map raw 0-10 to realistic 2.5-8.5 range
            # Prevents extreme 9-10 scores for non-perfect features
            normalized = max(0, min(10, raw))
            return round(min_val + (normalized / 10) * (max_val - min_val), 1)

        return {
            "Eyes":       calibrate(((1 - attrs.get('Narrow_Eyes', 0)) * 0.5 + attrs.get('Arched_Eyebrows', 0) * 0.5) * 10),
            "Skin":       calibrate((attrs.get('Rosy_Cheeks', 0) * 0.4 + attrs.get('Pale_Skin', 0) * 0.3 + (1 - attrs.get('Blurry', 0)) * 0.3) * 10),
            "Jawline":    calibrate(((1 - attrs.get('Chubby', 0)) * 0.5 + (1 - attrs.get('Double_Chin', 0)) * 0.5) * 10),
            "Lips":       calibrate(attrs.get('Big_Lips', 0) * 10),
            "Hair":       calibrate((attrs.get('Wavy_Hair', 0) * 0.4 + attrs.get('Bangs', 0) * 0.2 + (1 - attrs.get('Bald', 0)) * 0.4) * 10),
            "Symmetry":   calibrate(symmetry * 10, min_val=3.0, max_val=9.5),
            "Smile":      calibrate(attrs.get('Smiling', 0) * 10),
            "Cheekbones": calibrate(attrs.get('High_Cheekbones', 0) * 10),
        }

    def _calculate_overall(self, attract, symmetry, features):
        feature_avg = np.mean(list(features.values())) / 10
        overall = (attract * 0.5) + (symmetry * 0.3) + (feature_avg * 0.2)
        overall = min(max(overall, 0), 1)
        
        # Calibrate to prevent extreme scores
        # Map to realistic range 0.3 - 0.9 (3-9 out of 10)
        calibrated = 0.3 + (overall * 0.6)
        return round(calibrated, 3)

    def _get_age_group(self, age_score):
        if age_score > 0.7:   return "Young (18-25)"
        elif age_score > 0.4: return "Adult (26-40)"
        else:                 return "Mature (40+)"

    def generate_summary(self, result, mode='compliment'):
        score    = result['overall_score']
        features = result['features']
        attrs    = result['attributes']
        best     = max(features, key=features.get)
        worst    = min(features, key=features.get)

        if mode == 'roast':
            return self._roast_summary(score, best, worst, attrs, features)
        elif mode == 'compliment':
            return self._compliment_summary(score, best, worst, attrs, features)
        else:
            return self._grooming_summary(score, features, attrs)

    def _roast_summary(self, score, best, worst, attrs, features):
        # Openers based on score range
        if score < 3:
            openers = [
                f"Bro... even your mirror needs therapy after seeing you 💀 Score: {score}/10",
                f"I've seen better faces carved into a potato 💀 Score: {score}/10",
                f"Your face called. It wants a refund. Score: {score}/10",
                f"Scientists are baffled. Doctors are concerned. Score: {score}/10",
                f"I'd roast you harder but my keyboard would feel bad. Score: {score}/10",
                f"You're proof that evolution takes breaks. Score: {score}/10",
                f"Even your passport photo looks embarrassed. Score: {score}/10",
            ]
        elif score < 5:
            openers = [
                f"You're not ugly, you're just... aesthetically challenged 😂 Score: {score}/10",
                f"Mid is being generous here ngl. Score: {score}/10",
                f"Wikipedia would describe you as 'exists'. Score: {score}/10",
                f"You have a face made for radio. Score: {score}/10",
                f"Your vibe said 'I tried' and your face said 'did you though?' Score: {score}/10",
                f"You're giving participation trophy energy. Score: {score}/10",
                f"Not ugly, not pretty, just... there. Score: {score}/10",
                f"Your face is like a Monday. Nobody asked for it. Score: {score}/10",
            ]
        elif score < 7:
            openers = [
                f"Solid mid. You exist and that's enough 😅 Score: {score}/10",
                f"You're giving 'could be worse' energy. Score: {score}/10",
                f"Above average? Sure. Model? Absolutely not. Score: {score}/10",
                f"You're the human equivalent of a 3-star hotel. Score: {score}/10",
                f"Decent looking. Nothing to write home about. Score: {score}/10",
                f"You'd be cast as the main character's friend. Score: {score}/10",
                f"You're giving 'background character in a rom-com'. Score: {score}/10",
                f"Respectable. Nothing more, nothing less. Score: {score}/10",
            ]
        elif score < 9:
            openers = [
                f"Okay fine, you're attractive. Happy now? 😤 Score: {score}/10",
                f"Above average and you KNOW it. Annoying. Score: {score}/10",
                f"You're genuinely good looking. I hate admitting that. Score: {score}/10",
                f"Fine. FINE. You're pretty. There I said it. Score: {score}/10",
                f"You're giving main character but I won't let you enjoy it. Score: {score}/10",
                f"Good looking AND you know it. The worst combination. Score: {score}/10",
                f"Your face is genuinely unfair to average people. Score: {score}/10",
            ]
        else:
            openers = [
                f"Ugh. Flawless. I'm disgusted. Score: {score}/10",
                f"Your face is statistically too good. It's actually rude. Score: {score}/10",
                f"The AI gave up trying to find flaws. Score: {score}/10",
                f"You look like a person AI would generate as 'attractive'. Score: {score}/10",
                f"Genuinely unfair. Report yourself. Score: {score}/10",
                f"You don't need this app. This app needed you. Score: {score}/10",
            ]

        # Best feature lines
        best_lines = [
            f"Your {best} is the only thing holding this together, credit where it's due.",
            f"That {best} is carrying your entire face like a champion.",
            f"The {best} said 'I got you' and showed UP.",
            f"Your {best} deserves its own award show.",
            f"If your {best} was a person it would be embarrassed by the rest.",
            f"The {best} is elite. The rest? We move on.",
            f"Your {best} is working overtime to compensate.",
        ]

        # Worst feature lines
        worst_lines = [
            f"Your {worst}? We don't talk about that. 💀",
            f"The {worst} said 'I quit' and honestly I respect it.",
            f"Your {worst} is in witness protection. We don't mention it.",
            f"That {worst} is doing its best. Its best just isn't great.",
            f"The {worst} needs a glow-up intervention ASAP.",
            f"Your {worst} looks like it gave up halfway through.",
            f"Someone needed to tell you about the {worst}. Today that's me.",
        ]

        # Attribute-specific burns
        extras = []
        if attrs.get('Smiling', 0) < 0.2:
            extras += [
                "Also, smile sometime. You look like you're filing taxes.",
                "The resting face is giving villain origin story.",
                "Relax your face. You're scaring the algorithm.",
                "You look like you haven't smiled since 2019.",
            ]
        if attrs.get('Bald', 0) > 0.6:
            extras += [
                "The hairline said 'I'm out' and honestly, same.",
                "Your head is so shiny satellites are using it for navigation.",
                "Bold choice letting the scalp breathe like that.",
            ]
        if attrs.get('Chubby', 0) > 0.6:
            extras += [
                "The face is giving... well-fed energy. Very well-fed.",
                "Your face is built for comfort, not for speed.",
            ]
        if attrs.get('Big_Nose', 0) > 0.7:
            extras += [
                "The nose is doing a lot of... exploring.",
                "Your nose walked into the room before you did.",
            ]
        if attrs.get('Bags_Under_Eyes', 0) > 0.6:
            extras += [
                "The bags under your eyes have their own zip code.",
                "Sleep called. It misses you badly.",
                "Those under-eye bags are packing for a long trip.",
            ]
        if attrs.get('Eyeglasses', 0) > 0.5:
            extras += [
                "The glasses are doing a lot of heavy lifting here.",
                "Take the glasses off and let's see what we're actually working with.",
            ]
        if features.get('Hair', 5) < 3:
            extras += [
                "The hair situation needs a serious intervention.",
                "A barber is literally waiting for your call right now.",
            ]
        if features.get('Skin', 5) < 3:
            extras += [
                "The skin is crying out for a skincare routine.",
                "Your skin said 'please'. Please listen.",
            ]

        lines = [
            "😂 ROAST MODE — You asked for it",
            "",
            random.choice(openers),
            "",
            random.choice(best_lines),
            random.choice(worst_lines),
        ]
        if extras:
            lines += ["", random.choice(extras)]

        if score < 5:
            lines += ["", "But hey — confidence is free. Use it. 💀"]
        elif score < 7:
            lines += ["", "You're not in danger of being ugly. You're in danger of being forgettable. Fix that."]
        else:
            lines += ["", "You already know you're attractive. That's the real problem. 😤"]

        return "\n".join(lines)

    def _compliment_summary(self, score, best, worst, attrs, features):
        # Openers
        if score < 3:
            openers = [
                f"Beauty radiates from within and yours shines bright ✨ Score: {score}/10",
                f"You have a uniqueness that's genuinely hard to find 🌟 Score: {score}/10",
                f"Confidence is the most attractive thing and you have it! 💫 Score: {score}/10",
                f"You carry yourself with a charm that numbers can't measure 🌸 Score: {score}/10",
                f"Real beauty defies algorithms — and you prove that 💖 Score: {score}/10",
            ]
        elif score < 5:
            openers = [
                f"You have such a warm and genuine energy about you! 😊 Score: {score}/10",
                f"There's a natural charm here that's really attractive! 💫 Score: {score}/10",
                f"You have an interesting and memorable look! 🌟 Score: {score}/10",
                f"Your features come together in a really likeable way! 💖 Score: {score}/10",
                f"You give off incredibly approachable and friendly vibes! ✨ Score: {score}/10",
                f"There's something genuinely captivating about your look 🌸 Score: {score}/10",
            ]
        elif score < 7:
            openers = [
                f"You're genuinely good looking — don't undersell yourself! 😍 Score: {score}/10",
                f"Really strong features here — very attractive overall ✨ Score: {score}/10",
                f"You're giving main character energy and it absolutely works! 🔥 Score: {score}/10",
                f"Above average looks AND good energy? You're winning. Score: {score}/10",
                f"Legitimately attractive. The AI doesn't lie. 💫 Score: {score}/10",
                f"You have the kind of face people remember. Score: {score}/10",
                f"Very good looking with features that really stand out! 🌟 Score: {score}/10",
            ]
        elif score < 9:
            openers = [
                f"You're genuinely stunning — like, seriously 😍 Score: {score}/10",
                f"The AI is lowkey obsessed with your face and honestly? Fair. ✨ Score: {score}/10",
                f"Whatever you're doing — keep doing it because it's WORKING 🔥 Score: {score}/10",
                f"Exceptionally attractive. Top tier. No debate. Score: {score}/10",
                f"You have the kind of looks that stop people mid-sentence. Score: {score}/10",
                f"Genuinely beautiful. The numbers don't lie. 💖 Score: {score}/10",
                f"You're giving supermodel on a casual Tuesday. Score: {score}/10",
            ]
        else:
            openers = [
                f"Flawless. The AI had to take a moment. ✨ Score: {score}/10",
                f"Statistically and aesthetically exceptional. Score: {score}/10",
                f"You are what people mean when they say 'conventionally attractive'. Score: {score}/10",
                f"The algorithm returned 'breathtaking'. We agree. Score: {score}/10",
                f"Perfect score energy. You already knew. 💖 Score: {score}/10",
                f"You're the reason the beauty standard exists. Score: {score}/10",
            ]

        # Best feature compliments
        best_lines = [
            f"Your {best} is genuinely exceptional — it's the first thing anyone notices.",
            f"That {best} is doing something special — truly stands out.",
            f"Honestly your {best} is elite level — model worthy.",
            f"The {best} alone would make this analysis worth it.",
            f"Your {best} has incredible natural appeal.",
            f"That {best} is giving exactly what it should be giving.",
            f"Your {best} scores in the top percentile — genuinely impressive.",
        ]

        # Attribute-specific compliments
        extras = []
        if attrs.get('Smiling', 0) > 0.5:
            extras += [
                "And that smile? It genuinely lights up the entire frame 😄",
                "Your smile is your secret weapon and it's incredibly effective.",
                "That smile adds at least 2 points to every score.",
                "The smile is doing generational work here.",
            ]
        if attrs.get('High_Cheekbones', 0) > 0.5:
            extras += [
                "Those cheekbones are literally model-worthy — wow.",
                "The cheekbone structure here is genuinely elite.",
                "Cheekbones like that belong on magazine covers.",
            ]
        if attrs.get('Big_Eyes', 0) > 0.5:
            extras += [
                "Your eyes are incredibly expressive and beautiful!",
                "Those eyes are doing cinematic things.",
                "The eyes have a magnetic quality that's hard to ignore.",
            ]
        if attrs.get('Young', 0) > 0.7:
            extras += [
                "You look incredibly youthful — what's your secret? 🌟",
                "The youth in your face is genuinely remarkable.",
                "You're aging like fine wine apparently.",
            ]
        if attrs.get('Arched_Eyebrows', 0) > 0.6:
            extras += [
                "Those eyebrows are perfectly shaped — frame your face beautifully.",
                "Eyebrow game is seriously on point.",
            ]
        if attrs.get('Rosy_Cheeks', 0) > 0.5:
            extras += [
                "Those rosy cheeks give you such a healthy, vibrant glow!",
                "The natural flush in your cheeks is genuinely gorgeous.",
            ]
        if attrs.get('Blond_Hair', 0) > 0.6:
            extras += ["The hair color suits your features perfectly!"]
        if attrs.get('Wavy_Hair', 0) > 0.6:
            extras += ["The wavy hair adds incredible texture and dimension to your look."]
        if features.get('Symmetry', 5) > 8:
            extras += [
                "Your facial symmetry is off the charts — that's genuinely rare.",
                "The symmetry score alone puts you in rare company.",
            ]
        if features.get('Jawline', 5) > 7:
            extras += [
                "That jawline is sharp enough to cut glass — stunning.",
                "The jawline definition here is seriously impressive.",
            ]

        lines = [
            "✨ COMPLIMENT MODE — Here's the truth",
            "",
            random.choice(openers),
            "",
            random.choice(best_lines),
        ]
        if extras:
            random.shuffle(extras)
            lines += ["", extras[0]]
            if len(extras) > 1:
                lines += [extras[1]]

        if score >= 8:
            lines += ["", "You're genuinely in the top tier. Own it. 👑"]
        elif score >= 6:
            lines += ["", "You have a lot going for you — more than you probably realize. 🌟"]
        elif score >= 4:
            lines += ["", "Keep being you — your energy and confidence are your greatest assets. 💫"]
        else:
            lines += ["", "Real attractiveness goes beyond any score. You've got something special. 💖"]

        return "\n".join(lines)

    def _grooming_summary(self, score, features, attrs):
        intros = [
            f"💆 GROOMING ANALYSIS — Score: {score}/10\nPersonalized glow-up plan generated just for you:",
            f"💆 YOUR GLOW-UP GUIDE — Score: {score}/10\nAI-curated tips based on your face scan:",
            f"💆 IMPROVEMENT ROADMAP — Score: {score}/10\nHere's exactly how to level up your look:",
            f"💆 AURACHECK TIPS — Score: {score}/10\nCustom recommendations from your face analysis:",
            f"💆 FACE ANALYSIS REPORT — Score: {score}/10\nWhat to work on based on your unique features:",
        ]

        all_tips = {
            "skin_bad": [
                "• Skin: Start with the basics — cleanser, moisturizer, SPF 50 every single day.",
                "• Skin: Try a niacinamide serum for evening skin tone and reducing pores.",
                "• Skin: Add vitamin C serum in the morning for brightness and protection.",
                "• Skin: Retinol 2-3x per week at night will dramatically improve texture over time.",
                "• Skin: Drink 3L of water daily — hydration shows up on your face significantly.",
                "• Skin: Change your pillowcase twice a week — it makes a real difference.",
                "• Skin: Never sleep with sunscreen on — double cleanse every night.",
                "• Skin: Ice rolling in the morning reduces puffiness and tightens pores instantly.",
            ],
            "skin_ok": [
                "• Skin: Your skin is decent — add a weekly exfoliant to take it to the next level.",
                "• Skin: Try hyaluronic acid serum for extra hydration and plumpness.",
                "• Skin: SPF every day even indoors — prevents premature aging significantly.",
            ],
            "hair_bad": [
                "• Hair: Visit a barber or stylist and ask for a cut that suits your face shape.",
                "• Hair: Use a deep conditioning mask weekly to restore health and shine.",
                "• Hair: Switch to sulfate-free shampoo — it prevents stripping natural oils.",
                "• Hair: Ask your stylist about face-framing cuts — they change everything.",
                "• Hair: Try hair growth serum if thinning is a concern — minoxidil actually works.",
                "• Hair: Blow dry on cool setting and use heat protectant every time.",
            ],
            "hair_ok": [
                "• Hair: Your hair is good — try a styling product to add definition and texture.",
                "• Hair: Monthly trims keep your style looking fresh and intentional.",
            ],
            "jawline_bad": [
                "• Jawline: Mewing (tongue posture) practiced consistently reshapes the jaw over months.",
                "• Jawline: Reduce sodium and processed foods — facial bloating masks jawline definition.",
                "• Jawline: Facial exercises like jaw clenching 3x10 reps daily builds definition.",
                "• Jawline: Losing even 5% body fat reveals significantly more jaw definition.",
                "• Jawline: Try gua sha massage daily — it reduces puffiness and defines contours.",
                "• Jawline: Stay properly hydrated — dehydration causes facial bloating.",
            ],
            "jawline_ok": [
                "• Jawline: To sharpen further, try gua sha and reduce sodium intake.",
                "• Jawline: Your jaw is solid — face yoga can maintain and improve definition.",
            ],
            "eyes_bad": [
                "• Eyes: Get 8-9 hours of sleep consistently — nothing else fixes tired eyes.",
                "• Eyes: Use eye cream with caffeine and retinol for dark circles and puffiness.",
                "• Eyes: Cold eye masks in the morning reduce puffiness dramatically.",
                "• Eyes: Reduce screen time before bed — it directly affects how your eyes look.",
                "• Eyes: Groom your eyebrows — well-shaped brows frame your eyes completely.",
                "• Eyes: Try under-eye patches with hyaluronic acid for immediate improvement.",
            ],
            "eyes_ok": [
                "• Eyes: Your eyes are good — eyebrow grooming will frame them even better.",
                "• Eyes: Try a brow gel to keep them defined and polished throughout the day.",
            ],
            "smile_bad": [
                "• Smile: Practice smiling with your eyes (Duchenne smile) — it looks genuine and magnetic.",
                "• Smile: Teeth whitening strips used consistently make a visible difference.",
                "• Smile: Visit a dentist for a clean and professional whitening treatment.",
                "• Smile: Smiling more in daily life literally rewires your face over time.",
                "• Smile: Oil pulling with coconut oil for 10 mins daily naturally whitens teeth.",
                "• Smile: A genuine smile adds 1-2 full points to attractiveness — practice it.",
            ],
            "beard": [
                "• Beard: Clean up your beard edges — sharp lines transform your entire look.",
                "• Beard: Use beard oil daily to keep it soft, healthy and groomed.",
                "• Beard: A well-maintained beard can add significant jaw definition.",
                "• Beard: Visit a barber for a professional beard shape — worth every penny.",
                "• Beard: Try beard balm for hold and conditioning simultaneously.",
            ],
            "no_beard": [
                "• Consider trying a beard — even light stubble adds maturity and definition.",
                "• Light stubble (3-5 days) is scientifically the most attractive beard length.",
            ],
            "glasses": [
                "• Eyewear: Your glasses frames matter a lot — invest in quality frames that suit your face shape.",
                "• Eyewear: Consider contacts for social occasions — they change your look dramatically.",
                "• Eyewear: Blue-light glasses actually improve sleep quality and eye health.",
            ],
            "general": [
                "• Posture: Good posture makes your face look more defined — chin slightly up and back.",
                "• Lighting: Learn your good angles — lighting from above and slightly in front is universally flattering.",
                "• Hydration: 3L of water daily is one of the highest ROI things you can do for your face.",
                "• Sleep: 8 hours of quality sleep is literally free skincare and recovery.",
                "• Exercise: Cardio 3x per week reduces facial fat and improves skin quality significantly.",
                "• Diet: Reduce sugar and dairy for 30 days — most people see dramatic skin improvement.",
                "• Sunscreen: SPF 50 daily prevents aging better than any anti-aging product exists.",
                "• Stress: Chronic stress causes breakouts, dull skin and hair loss — manage it actively.",
            ]
        }

        selected_tips = []

        # Skin tips
        if features.get('Skin', 5) < 4:
            selected_tips += random.sample(all_tips["skin_bad"], min(3, len(all_tips["skin_bad"])))
        elif features.get('Skin', 5) < 7:
            selected_tips += random.sample(all_tips["skin_ok"], 1)

        # Hair tips
        if features.get('Hair', 5) < 4:
            selected_tips += random.sample(all_tips["hair_bad"], min(2, len(all_tips["hair_bad"])))
        elif features.get('Hair', 5) < 6:
            selected_tips += random.sample(all_tips["hair_ok"], 1)

        # Jawline tips
        if features.get('Jawline', 5) < 5:
            selected_tips += random.sample(all_tips["jawline_bad"], min(2, len(all_tips["jawline_bad"])))
        elif features.get('Jawline', 5) < 7:
            selected_tips += random.sample(all_tips["jawline_ok"], 1)

        # Eyes tips
        if features.get('Eyes', 5) < 5:
            selected_tips += random.sample(all_tips["eyes_bad"], min(2, len(all_tips["eyes_bad"])))
        elif features.get('Eyes', 5) < 7:
            selected_tips += random.sample(all_tips["eyes_ok"], 1)

        # Smile tips
        if features.get('Smile', 5) < 5:
            selected_tips += random.sample(all_tips["smile_bad"], min(2, len(all_tips["smile_bad"])))

        # Beard tips
        if attrs.get('No_Beard', 0) < 0.4:
            selected_tips += random.sample(all_tips["beard"], min(2, len(all_tips["beard"])))
        elif score < 6 and attrs.get('Male', 0) > 0.5:
            selected_tips += random.sample(all_tips["no_beard"], 1)

        # Glasses
        if attrs.get('Eyeglasses', 0) > 0.5:
            selected_tips += random.sample(all_tips["glasses"], 1)

        # Always add general tips
        selected_tips += random.sample(all_tips["general"], min(3, len(all_tips["general"])))

        # Shuffle so order feels different each time
        random.shuffle(selected_tips)

        lines = [random.choice(intros), ""]
        lines += selected_tips

        if score >= 8:
            lines += ["", "🏆 You're already elite — these tips will make you untouchable."]
        elif score >= 6:
            lines += ["", "💪 Strong foundation! Implement 3 of these consistently and watch the difference."]
        elif score >= 4:
            lines += ["", "🌱 Solid starting point. Pick 2-3 tips and commit to them for 30 days minimum."]
        else:
            lines += ["", "✨ Everyone starts somewhere. Consistency over 90 days will genuinely transform your look."]

        return "\n".join(lines)
    
    def get_celebrity_lookalike(self, attributes, is_male=True):
        import random
        a = attributes

        # Helper to get attribute value safely
        def attr(name, default=0.5):
            return float(a.get(name, default))

        # Build face profile
        profile = {
            "symmetry_high":   attr('High_Cheekbones') > 0.55,
            "young":           attr('Young') > 0.55,
            "smiling":         attr('Smiling') > 0.5,
            "big_eyes":        attr('Narrow_Eyes') < 0.35,
            "sharp_jaw":       attr('Chubby') < 0.3 and attr('Double_Chin') < 0.3,
            "beard":           attr('No_Beard') < 0.4,
            "wavy_hair":       attr('Wavy_Hair') > 0.5,
            "straight_hair":   attr('Straight_Hair') > 0.5,
            "attractive":      attr('Attractive') > 0.55,
            "oval_face":       attr('Oval_Face') > 0.5,
            "big_lips":        attr('Big_Lips') > 0.5,
            "rosy_cheeks":     attr('Rosy_Cheeks') > 0.5,
            "bushy_eyebrows":  attr('Bushy_Eyebrows') > 0.5,
            "arched_eyebrows": attr('Arched_Eyebrows') > 0.5,
            "pointy_nose":     attr('Pointy_Nose') > 0.5,
            "heavy_makeup":    attr('Heavy_Makeup') > 0.5,
            "bangs":           attr('Bangs') > 0.5,
            "bald":            attr('Bald') > 0.4,
            "blond":           attr('Blond_Hair') > 0.4,
            "black_hair":      attr('Black_Hair') > 0.4,
        }

        def match_score(requirements):
            """Score how well profile matches requirements"""
            score = 0
            for req, expected in requirements.items():
                if req in profile and profile[req] == expected:
                    score += 1
            return score / len(requirements)

        if is_male:
            celebrities = {
                # Indian male celebrities
                "Hrithik Roshan": {
                    "requirements": {
                        "sharp_jaw": True, "symmetry_high": True,
                        "attractive": True, "beard": False, "big_eyes": True
                    },
                    "reason": "Chiseled jawline, high cheekbones, striking eyes",
                    "known_for": "Most handsome Indian actor"
                },
                "Ranveer Singh": {
                    "requirements": {
                        "smiling": True, "bushy_eyebrows": True,
                        "attractive": True, "beard": True
                    },
                    "reason": "Bold expressive features, magnetic energy",
                    "known_for": "Versatile actor, bold personality"
                },
                "Ranbir Kapoor": {
                    "requirements": {
                        "young": True, "oval_face": True,
                        "attractive": True, "beard": False, "smiling": True
                    },
                    "reason": "Oval face, charming youthful features",
                    "known_for": "Boy-next-door charm"
                },
                "Vicky Kaushal": {
                    "requirements": {
                        "beard": True, "sharp_jaw": True,
                        "symmetry_high": True, "attractive": True
                    },
                    "reason": "Rugged beard, strong bone structure",
                    "known_for": "National Film Award winner"
                },
                "Kartik Aaryan": {
                    "requirements": {
                        "young": True, "smiling": True,
                        "beard": False, "wavy_hair": True
                    },
                    "reason": "Wavy hair, bright smile, clean-cut look",
                    "known_for": "Romantic hero, dimpled smile"
                },
                "Shahid Kapoor": {
                    "requirements": {
                        "big_eyes": True, "sharp_jaw": True,
                        "attractive": True, "young": True
                    },
                    "reason": "Intense eyes, sharp jawline, expressive face",
                    "known_for": "Intense roles, chocolate boy looks"
                },
                "Tiger Shroff": {
                    "requirements": {
                        "young": True, "beard": False,
                        "attractive": True, "sharp_jaw": True
                    },
                    "reason": "Ultra-sharp features, athletic face structure",
                    "known_for": "Action star, youthful looks"
                },
                "Sidharth Malhotra": {
                    "requirements": {
                        "beard": False, "straight_hair": True,
                        "symmetry_high": True, "sharp_jaw": True
                    },
                    "reason": "Clean-cut look, defined features, sharp jaw",
                    "known_for": "Classic handsome look"
                },
                "Aditya Roy Kapur": {
                    "requirements": {
                        "beard": True, "big_eyes": True,
                        "attractive": True, "young": True
                    },
                    "reason": "Brooding eyes, effortless charm",
                    "known_for": "Brooding romantic hero"
                },
                "Varun Dhawan": {
                    "requirements": {
                        "smiling": True, "oval_face": True,
                        "young": True, "attractive": True
                    },
                    "reason": "Warm smile, approachable features",
                    "known_for": "Boy-next-door with great physique"
                },
                # International male celebrities
                "Timothée Chalamet": {
                    "requirements": {
                        "young": True, "beard": False, "sharp_jaw": True,
                        "oval_face": True, "attractive": True
                    },
                    "reason": "Angular sharp features, artistic aesthetic",
                    "known_for": "Hollywood's most stylish young actor"
                },
                "Henry Cavill": {
                    "requirements": {
                        "beard": True, "sharp_jaw": True,
                        "symmetry_high": True, "attractive": True
                    },
                    "reason": "Superman jaw, perfectly defined features",
                    "known_for": "Most classically handsome Hollywood actor"
                },
                "Chris Hemsworth": {
                    "requirements": {
                        "beard": True, "sharp_jaw": True,
                        "blond": True, "attractive": True
                    },
                    "reason": "Strong rugged look, powerful presence",
                    "known_for": "Thor, ultimate masculine looks"
                },
                "Zac Efron": {
                    "requirements": {
                        "young": True, "smiling": True,
                        "beard": False, "sharp_jaw": True
                    },
                    "reason": "Bright smile, athletic jaw, youthful charm",
                    "known_for": "Heartthrob, incredible jawline"
                },
                "Ryan Reynolds": {
                    "requirements": {
                        "smiling": True, "symmetry_high": True,
                        "attractive": True, "sharp_jaw": True
                    },
                    "reason": "Charming smile, great bone structure",
                    "known_for": "Witty charm, handsome face"
                },
                "Harry Styles": {
                    "requirements": {
                        "young": True, "wavy_hair": True,
                        "big_eyes": True, "attractive": True
                    },
                    "reason": "Expressive eyes, unique stylish features",
                    "known_for": "Fashion icon, unique beauty"
                },
            }

        else:
            celebrities = {
                # Indian female celebrities
                "Deepika Padukone": {
                    "requirements": {
                        "symmetry_high": True, "attractive": True,
                        "smiling": True, "oval_face": True, "sharp_jaw": True
                    },
                    "reason": "Stunning cheekbones, radiant smile, perfect symmetry",
                    "known_for": "Most beautiful Indian actress"
                },
                "Aishwarya Rai": {
                    "requirements": {
                        "big_eyes": True, "attractive": True,
                        "symmetry_high": True, "oval_face": True
                    },
                    "reason": "Mesmerizing eyes, timeless classical beauty",
                    "known_for": "Former Miss World, most beautiful eyes"
                },
                "Priyanka Chopra": {
                    "requirements": {
                        "attractive": True, "symmetry_high": True,
                        "smiling": True, "big_lips": True
                    },
                    "reason": "Bold features, charismatic global presence",
                    "known_for": "International superstar, bold beauty"
                },
                "Alia Bhatt": {
                    "requirements": {
                        "young": True, "smiling": True,
                        "rosy_cheeks": True, "attractive": True
                    },
                    "reason": "Fresh youthful glow, warm expressive smile",
                    "known_for": "Gen-Z favourite, natural beauty"
                },
                "Katrina Kaif": {
                    "requirements": {
                        "symmetry_high": True, "attractive": True,
                        "big_eyes": True, "sharp_jaw": True
                    },
                    "reason": "Sharp features, beautiful symmetry, perfect skin",
                    "known_for": "Most beautiful face in Bollywood"
                },
                "Anushka Sharma": {
                    "requirements": {
                        "big_lips": True, "smiling": True,
                        "young": True, "rosy_cheeks": True
                    },
                    "reason": "Full lips, expressive personality, rosy glow",
                    "known_for": "Natural beauty, expressive face"
                },
                "Kareena Kapoor": {
                    "requirements": {
                        "attractive": True, "symmetry_high": True,
                        "oval_face": True, "heavy_makeup": True
                    },
                    "reason": "Classic timeless beauty, defined cheekbones",
                    "known_for": "Begum of Bollywood, size zero icon"
                },
                "Shraddha Kapoor": {
                    "requirements": {
                        "young": True, "big_eyes": True,
                        "smiling": True, "bangs": True
                    },
                    "reason": "Doe eyes, sweet approachable charm",
                    "known_for": "Most loved actress, cute features"
                },
                "Sara Ali Khan": {
                    "requirements": {
                        "young": True, "smiling": True,
                        "rosy_cheeks": True, "oval_face": True
                    },
                    "reason": "Bright infectious smile, youthful radiance",
                    "known_for": "Vivacious personality, bubbly looks"
                },
                "Janhvi Kapoor": {
                    "requirements": {
                        "young": True, "big_eyes": True,
                        "rosy_cheeks": True, "attractive": True
                    },
                    "reason": "Striking doe eyes, delicate feminine features",
                    "known_for": "Sridevi's daughter, ethereal beauty"
                },
                "Kiara Advani": {
                    "requirements": {
                        "attractive": True, "smiling": True,
                        "sharp_jaw": True, "young": True
                    },
                    "reason": "Million dollar smile, sharp elegant features",
                    "known_for": "Glamorous looks, infectious smile"
                },
                "Taapsee Pannu": {
                    "requirements": {
                        "attractive": True, "sharp_jaw": True,
                        "big_eyes": True, "beard": False
                    },
                    "reason": "Strong natural features, powerful presence",
                    "known_for": "Natural beauty, powerful actress"
                },
                # International female celebrities
                "Scarlett Johansson": {
                    "requirements": {
                        "big_lips": True, "attractive": True,
                        "wavy_hair": True, "symmetry_high": True
                    },
                    "reason": "Full lips, classic Hollywood beauty",
                    "known_for": "Hollywood's most attractive actress"
                },
                "Emma Stone": {
                    "requirements": {
                        "rosy_cheeks": True, "smiling": True,
                        "big_eyes": True, "attractive": True
                    },
                    "reason": "Rosy natural glow, expressive eyes",
                    "known_for": "Natural beauty, Oscar winner"
                },
                "Zendaya": {
                    "requirements": {
                        "young": True, "attractive": True,
                        "sharp_jaw": True, "big_eyes": True
                    },
                    "reason": "Striking features, effortless elegance",
                    "known_for": "Gen-Z style icon, stunning looks"
                },
                "Margot Robbie": {
                    "requirements": {
                        "blond": True, "attractive": True,
                        "smiling": True, "symmetry_high": True
                    },
                    "reason": "Stunning symmetry, radiant blonde beauty",
                    "known_for": "One of Hollywood's most beautiful actresses"
                },
            }

        # Score each celebrity
        scored = []
        for name, data in celebrities.items():
            score = match_score(data["requirements"])
            scored.append({
                "name":      name,
                "score":     score,
                "reason":    data["reason"],
                "known_for": data["known_for"]
            })

        # Sort by score, add small random factor for variety
        scored.sort(key=lambda x: x["score"] + random.uniform(0, 0.15), reverse=True)

        # Return top 2
        top2 = scored[:2]
        return [(c["name"], f"{c['reason']} • Known for: {c['known_for']}") for c in top2]