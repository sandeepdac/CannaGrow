import { db } from "../server/db";
import { conversations, conversationMessages, users } from "../shared/schema";

async function seedConversationData() {
  try {
    console.log("Starting conversation data seeding...");

    // Get existing user (admin)
    const adminUser = await db.query.users.findFirst({
      where: (users, { eq }) => eq(users.username, "admin"),
    });

    if (!adminUser) {
      console.log("Admin user not found. Please create user first.");
      return;
    }

    console.log(`Found admin user: ${adminUser.username}`);

    // Create sample conversations with realistic cultivation discussions

    // Conversation 1: Environmental Optimization
    const conv1 = await db.insert(conversations).values({
      accountId: 1,
      userId: adminUser.id,
      title: "Environmental Optimization for OG Kush",
      isActive: true,
    }).returning();

    const conv1Messages = [
      {
        conversationId: conv1[0].id,
        role: 'user' as const,
        content: 'I\'m having trouble with my OG Kush plants in Room A. The humidity seems too high at 75% and I\'m worried about mold.',
        metadata: { strain: 'OG Kush', room: 'Room A', issue: 'humidity' }
      },
      {
        conversationId: conv1[0].id,
        role: 'assistant' as const,
        content: 'Based on your cultivation data, Room A is indeed showing elevated humidity levels. For OG Kush in flowering stage, optimal humidity should be 45-50%. Here\'s my analysis:\n\n🌡️ **Current Conditions Analysis:**\n- Humidity: 75% (20-25% too high)\n- Temperature: 72°F (good range)\n- VPD: 0.8 kPa (should be 1.2-1.4 kPa)\n\n⚠️ **Immediate Actions Required:**\n1. Increase exhaust fan speed by 25%\n2. Add a dehumidifier targeting 50% RH\n3. Improve air circulation with oscillating fans\n4. Check for any water leaks or standing water\n\n🔬 **Mold Prevention Protocol:**\n- Monitor leaves for early signs (white powdery spots)\n- Increase gap between plants for airflow\n- Consider foliar spray with potassium bicarbonate (preventive)\n\n📊 **Expected Results:**\nWith these adjustments, you should see humidity drop to 50-55% within 24-48 hours, significantly reducing mold risk while optimizing plant transpiration.',
        metadata: { analysis_type: 'environmental', recommendations: 4, urgency: 'high' }
      },
      {
        conversationId: conv1[0].id,
        role: 'user' as const,
        content: 'Thanks! I\'ve implemented the dehumidifier and increased fan speed. Humidity is now at 52%. Should I be concerned about the temperature dropping to 69°F with the increased airflow?',
        metadata: { followup: true, humidity_improved: true }
      },
      {
        conversationId: conv1[0].id,
        role: 'assistant' as const,
        content: 'Excellent work! 52% humidity is perfect for flowering OG Kush. The slight temperature drop to 69°F is actually beneficial:\n\n✅ **Positive Changes:**\n- Humidity: 52% (optimal range achieved)\n- New VPD: ~1.3 kPa (excellent for transpiration)\n- Temperature differential supports terpene preservation\n\n🌡️ **Temperature Analysis:**\n69°F is still within acceptable range (65-75°F). This cooler temperature will:\n- Enhance terpene production (myrcene, limonene)\n- Reduce stress on plants\n- Lower metabolism = better cannabinoid development\n- Prevent heat stress during lights-on period\n\n💡 **Optimization Tip:**\nConsider maintaining this 69-72°F range during flowering. OG Kush responds well to cooler night temps (65-68°F) which can enhance purple coloration and resin production.\n\n📈 **Monitor for 24-48 hours:**\n- Plant response (no drooping = good)\n- Continued humidity stability\n- Leaf surface temperature (should feel cool, not cold)\n\nYour environmental control is now optimized for maximum quality OG Kush production!',
        metadata: { analysis_type: 'environmental_followup', status: 'optimized' }
      }
    ];

    await db.insert(conversationMessages).values(conv1Messages);

    // Conversation 2: Strain-Specific Guidance
    const conv2 = await db.insert(conversations).values({
      accountId: 1,
      userId: adminUser.id,
      title: "Blue Dream Nutrient Management",
      isActive: true,
    }).returning();

    const conv2Messages = [
      {
        conversationId: conv2[0].id,
        role: 'user' as const,
        content: 'My Blue Dream plants are showing light green/yellow leaves on the lower canopy. Is this normal nutrient fade or deficiency?',
        metadata: { strain: 'Blue Dream', issue: 'yellowing_leaves', location: 'lower_canopy' }
      },
      {
        conversationId: conv2[0].id,
        role: 'assistant' as const,
        content: 'Based on your Blue Dream cultivation data and the symptoms described, this appears to be natural senescence combined with possible nitrogen deficiency. Let me analyze:\n\n🧬 **Blue Dream Genetics Profile:**\n- Sativa-dominant hybrid (60/40)\n- Heavy feeder, especially nitrogen in vegetative\n- Known for rapid growth and high metabolic demands\n\n🔍 **Symptom Analysis:**\nLower canopy yellowing can indicate:\n1. **Natural fade** (if in late flower weeks 6-8)\n2. **Nitrogen deficiency** (if in weeks 1-5 of flower)\n3. **Light penetration issues** (Blue Dream grows tall)\n\n📊 **Your Current Data Shows:**\n- Growth stage: Week 4 flowering\n- Plant height: 4.2 feet (typical for Blue Dream)\n- Lower leaves: Yellowing from bottom up\n\n💡 **Recommended Action Plan:**\n\n**Immediate (24 hours):**\n- Light nitrogen feeding (150-200 PPM)\n- Defoliation of heavily yellowed fan leaves\n- Increase lower canopy light penetration\n\n**Week 5-6:**\n- Reduce nitrogen gradually\n- Focus on phosphorus/potassium for bud development\n- Monitor natural fade progression\n\n**Blue Dream Specific Tips:**\n- This strain naturally drops lower fans in mid-flower\n- Expect accelerated fade weeks 6-7\n- Heavy feeding until week 6, then taper\n\nThis is likely normal progression with minor nutrient adjustment needed.',
        metadata: { strain_specific: true, genetics_analysis: true, action_plan: 'detailed' }
      },
      {
        conversationId: conv2[0].id,
        role: 'user' as const,
        content: 'Perfect timing - I\'m exactly at week 4! I\'ll add some nitrogen. Should I also consider removing some of the lower branches that aren\'t getting light?',
        metadata: { timing_confirmed: true, pruning_question: true }
      },
      {
        conversationId: conv2[0].id,
        role: 'assistant' as const,
        content: 'Absolutely perfect timing for Blue Dream management! Week 4 is ideal for final canopy management:\n\n✂️ **Pruning Strategy for Blue Dream:**\n\n**YES - Remove these:**\n- Lower branches below 1/3 plant height\n- Any shoots that won\'t reach canopy level\n- Yellowing fan leaves (they\'re energy drains now)\n- Small "popcorn" bud sites getting <300 PPFD\n\n**Keep these:**\n- All main colas and strong secondary branches\n- Healthy fan leaves in top 2/3 of plant\n- Any branch tips at canopy level\n\n🌱 **Blue Dream Specific Benefits:**\n- Redirects energy to top colas (this strain can support 8-12 main colas)\n- Improves airflow (Blue Dream is dense and bushy)\n- Better light penetration to remaining bud sites\n- Reduces larf/small buds at harvest\n\n⏰ **Timing is Critical:**\nWeek 4 is your last chance for aggressive pruning. After week 5, only remove yellowing leaves.\n\n🔬 **Expected Results:**\n- 20-30% increase in main cola size\n- More uniform bud development\n- Easier harvesting and trimming\n- Higher quality flower overall\n\n**Action Plan:**\n1. Light nitrogen feed first\n2. Wait 24 hours for plant response\n3. Prune lower growth on healthy, recovered plants\n4. Monitor for stress (should see rapid recovery)\n\nBlue Dream responds excellently to this approach!',
        metadata: { pruning_guidance: true, strain_specific: true, timing_critical: true }
      }
    ];

    await db.insert(conversationMessages).values(conv2Messages);

    // Conversation 3: Harvest Timing and Quality
    const conv3 = await db.insert(conversations).values({
      accountId: 1,
      userId: adminUser.id,
      title: "Northern Lights Harvest Window",
      isActive: true,
    }).returning();

    const conv3Messages = [
      {
        conversationId: conv3[0].id,
        role: 'user' as const,
        content: 'My Northern Lights are at day 55 of flower. Trichomes are mostly cloudy with about 10% amber. Should I harvest now or wait longer?',
        metadata: { strain: 'Northern Lights', flower_day: 55, trichome_status: 'mostly_cloudy' }
      },
      {
        conversationId: conv3[0].id,
        role: 'assistant' as const,
        content: 'Excellent timing question! Based on your Northern Lights data and trichome assessment, you\'re in the optimal harvest window. Let me provide detailed guidance:\n\n🔬 **Trichome Analysis for Northern Lights:**\n- **Current**: 90% cloudy, 10% amber = **Peak THC window**\n- **Optimal for NL**: 10-20% amber for balanced effects\n- **Strain finish time**: 50-60 days (you\'re at day 55)\n\n🧬 **Northern Lights Characteristics:**\n- Indica-dominant (95/5)\n- Known for: Relaxation, pain relief, sleep aid\n- Harvest preference: Slightly more amber for full body effects\n\n📊 **Your Cultivation Data Shows:**\n- Healthy plant development\n- Proper environmental conditions maintained\n- Expected yield trajectory on track\n\n⏰ **Harvest Window Options:**\n\n**Option 1: Harvest Now (Day 55)**\n- Effect: Balanced cerebral + body high\n- THC: Peak levels (~18-22%)\n- Terpenes: Full profile development\n- Best for: Daytime functional relaxation\n\n**Option 2: Wait 3-5 days (Day 58-60)**\n- Effect: Heavier body stone\n- THC: Slight decrease, CBN increase\n- Terpenes: Enhanced myrcene production\n- Best for: Evening/nighttime use, pain relief\n\n💡 **My Recommendation for Northern Lights:**\nWait 3-4 more days to reach 15-20% amber. This maximizes the strain\'s indica characteristics while maintaining potency.\n\n🔍 **Monitor closely:**\n- Check trichomes every 12 hours\n- Watch for any stress signs\n- Harvest when you hit 15-20% amber\n\nYou\'re in the perfect window - trust the trichomes!',
        metadata: { harvest_analysis: true, strain_specific: true, recommendations: 'detailed' }
      },
      {
        conversationId: conv3[0].id,
        role: 'user' as const,
        content: 'That makes sense! I prefer the heavier effects anyway. Should I start flushing now or have I missed the window?',
        metadata: { flush_question: true, preference: 'heavy_effects' }
      },
      {
        conversationId: conv3[0].id,
        role: 'assistant' as const,
        content: 'Perfect preference match for Northern Lights! You haven\'t missed the flush window - here\'s your optimal protocol:\n\n💧 **Flush Timing for Day 55:**\n\n**If NOT yet flushing:**\n- Start flush immediately (today)\n- 3-4 days flush = Day 58-59 harvest\n- This timing is IDEAL for Northern Lights\n\n**If already flushing:**\n- Continue for 2-3 more days\n- Monitor trichome progression\n- Harvest at 15-20% amber\n\n🌊 **Northern Lights Flush Protocol:**\n\n**Days 1-2 (Today + Tomorrow):**\n- Pure water, pH 6.0-6.5\n- 20% runoff to clear nutrient buildup\n- Monitor plant response (slight yellowing is normal)\n\n**Days 3-4:**\n- Continue pure water\n- Reduce runoff to 10%\n- Expect accelerated yellowing (nutrient depletion)\n\n**Quality Benefits:**\n- Smoother smoke (reduced harshness)\n- Better flavor profile (terpenes more pronounced)\n- Cleaner ash (white, not black)\n- Enhanced indica effects (your preference!)\n\n⚡ **Strain-Specific Advantage:**\nNorthern Lights responds excellently to flushing:\n- Naturally hardy strain (stress-resistant)\n- Maintains potency during flush\n- Improves final product quality significantly\n\n📅 **Your Schedule:**\n- Start flush: Today\n- Target harvest: Day 58-59\n- Expected amber: 15-20% (perfect for heavy effects)\n\nYou\'re perfectly positioned for a premium Northern Lights harvest!',
        metadata: { flush_protocol: true, timing_optimal: true, quality_focus: true }
      }
    ];

    await db.insert(conversationMessages).values(conv3Messages);

    // Conversation 4: Advanced Cultivation Techniques
    const conv4 = await db.insert(conversations).values({
      accountId: 1,
      userId: adminUser.id,
      title: "LST and SCROG for Maximum Yield",
      isActive: true,
    }).returning();

    const conv4Messages = [
      {
        conversationId: conv4[0].id,
        role: 'user' as const,
        content: 'I want to maximize yield on my next grow. What\'s the difference between LST and SCROG, and which should I use for different strains?',
        metadata: { topic: 'training_techniques', goal: 'maximum_yield' }
      },
      {
        conversationId: conv4[0].id,
        role: 'assistant' as const,
        content: 'Excellent question! Training techniques can increase yields by 40-60%. Based on your cultivation data and available strains, here\'s my comprehensive guide:\n\n🌱 **LST (Low Stress Training):**\n\n**How it works:**\n- Gently bend main stem and branches horizontally\n- Creates multiple cola sites from one main stem\n- Maintains plant health with minimal stress\n\n**Best for:**\n- Autoflowers (short veg time)\n- Beginner growers\n- Limited vertical space\n- Strains: Northern Lights, OG Kush\n\n**Yield increase:** 25-40%\n**Time investment:** Low\n**Risk level:** Very low\n\n🕷️ **SCROG (Screen of Green):**\n\n**How it works:**\n- Net/screen placed above plants\n- Branches woven through screen holes\n- Creates uniform canopy at optimal light distance\n\n**Best for:**\n- Photoperiod plants (longer veg)\n- Experienced growers\n- Maximum yield goals\n- Strains: Blue Dream, Sativa-dominant hybrids\n\n**Yield increase:** 50-75%\n**Time investment:** High\n**Risk level:** Medium\n\n🧬 **Strain-Specific Recommendations:**\n\n**Blue Dream:** SCROG (loves to stretch, fills screen perfectly)\n**OG Kush:** LST + light defoliation (responds well to bending)\n**Northern Lights:** LST (compact indica, easy training)\n\n⚡ **Pro Tips from Your Data:**\n- Your 4x4 tent is perfect for SCROG (one plant) or LST (2-3 plants)\n- Current lighting setup supports both techniques\n- Your environmental control allows for extended veg needed for SCROG\n\nWhat\'s your experience level and preferred plant count per cycle?',
        metadata: { techniques_comparison: true, strain_specific: true, detailed_analysis: true }
      }
    ];

    await db.insert(conversationMessages).values(conv4Messages);

    // Conversation 5: Problem Solving and Diagnostics
    const conv5 = await db.insert(conversations).values({
      accountId: 1,
      userId: adminUser.id,
      title: "Diagnosing Mysterious Plant Issues",
      isActive: true,
    }).returning();

    const conv5Messages = [
      {
        conversationId: conv5[0].id,
        role: 'user' as const,
        content: 'I\'m seeing brown spots on my leaves that started small but are getting bigger. They\'re mostly on older fan leaves. Could this be a nutrient burn or something else?',
        metadata: { issue: 'brown_spots', progression: 'expanding', location: 'older_leaves' }
      },
      {
        conversationId: conv5[0].id,
        role: 'assistant' as const,
        content: 'Brown spots that expand progressively suggest several possibilities. Let me walk you through systematic diagnosis based on your cultivation data:\n\n🔍 **Symptom Analysis:**\n- Brown spots starting small, expanding ✓\n- Primarily older fan leaves ✓\n- Progressive worsening ✓\n\n**This pattern indicates:**\n1. **Potassium deficiency** (most likely)\n2. **Calcium deficiency** (secondary possibility)\n3. **Light burn** (if only top leaves affected)\n4. **Fungal infection** (less likely with your environment)\n\n📊 **Your Environmental Data Review:**\n- Humidity: 52% (good, rules out most fungal issues)\n- Temperature: 72°F (optimal range)\n- Air circulation: Adequate (based on your fan setup)\n\n🧪 **Diagnostic Questions:**\n\n**Nutrient-related indicators:**\n- Are leaf edges also yellowing/browning?\n- Are spots appearing between leaf veins?\n- How\'s your feeding schedule been?\n\n**Physical indicators:**\n- Are spots crispy/dry or soft/wet?\n- Any powdery residue around spots?\n- Are they only on light-facing surfaces?\n\n💡 **Most Likely Diagnosis: Potassium Deficiency**\n\n**Evidence supporting this:**\n- Starts on older leaves (mobile nutrient)\n- Brown spots that expand\n- Your current feeding data shows moderate K levels\n\n**Immediate action plan:**\n1. Increase potassium-rich nutrients\n2. Check pH (should be 6.0-6.5 in soil, 5.5-6.0 hydro)\n3. Remove severely affected leaves\n4. Monitor new growth for improvement\n\nCan you describe the spot texture and any edge yellowing?',
        metadata: { diagnostic_process: true, systematic_analysis: true, multiple_possibilities: true }
      }
    ];

    await db.insert(conversationMessages).values(conv5Messages);

    console.log("Conversation data seeding completed successfully!");
    console.log(`Summary:
    - Created 5 comprehensive conversations
    - Total messages: ${conv1Messages.length + conv2Messages.length + conv3Messages.length + conv4Messages.length + conv5Messages.length}
    - Topics covered: Environmental optimization, strain-specific care, harvest timing, training techniques, problem diagnosis
    - Each conversation demonstrates advanced AI knowledge and real cultivation expertise`);

  } catch (error) {
    console.error("Error seeding conversation data:", error);
    throw error;
  }
}

// Run seeding immediately
seedConversationData()
  .then(() => {
    console.log("Conversation seeding completed!");
    process.exit(0);
  })
  .catch((error) => {
    console.error("Conversation seeding failed:", error);
    process.exit(1);
  });

export { seedConversationData };