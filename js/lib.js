// Project Strong — structured library: body regions, exercises, skill tracks,
// assessment tests, achievements, education. Pure data, no DOM.

export const REGIONS = {
  neck:       { name: 'Neck', info: 'Holds and turns your head. Gets tight with screen time.' },
  shoulders:  { name: 'Shoulders', info: 'Deltoids. Lift and rotate your arms.' },
  chest:      { name: 'Chest', info: 'Pectorals. Push things away from you.' },
  biceps:     { name: 'Biceps', info: 'Bend your elbows. Help with pulling.' },
  triceps:    { name: 'Triceps', info: 'Straighten your elbows. Help with pushing.' },
  forearms:   { name: 'Forearms', info: 'Grip and wrist control.' },
  core:       { name: 'Abs', info: 'Brace your trunk and link upper and lower body.' },
  obliques:   { name: 'Obliques', info: 'Side abs. Rotate and resist twisting.' },
  upperback:  { name: 'Upper back', info: 'Traps and rhomboids. Pull shoulders back, support posture.' },
  lats:       { name: 'Lats', info: 'Big back muscles. Power pull-ups and rows.' },
  lowerback:  { name: 'Lower back', info: 'Spinal erectors. Keep you upright when you hinge and lift.' },
  hips:       { name: 'Outer hips', info: 'Glute medius and friends. Keep your pelvis steady on one leg.' },
  hipflexors: { name: 'Hip flexors', info: 'Lift your knees. Shorten with long sitting.' },
  glutes:     { name: 'Glutes', info: 'Strongest hip muscles. Stand up, climb, run.' },
  adductors:  { name: 'Inner thighs', info: 'Adductors. Control your knees and open your hips.' },
  quads:      { name: 'Quads', info: 'Front of thigh. Straighten your knees.' },
  hamstrings: { name: 'Hamstrings', info: 'Back of thigh. Bend knees, extend hips.' },
  knees:      { name: 'Knees', info: 'Joint, not a muscle. Tracked for comfort only.' },
  calves:     { name: 'Calves', info: 'Push off the ground when you walk and run.' },
  shins:      { name: 'Shins', info: 'Lift your toes. Work with ankle mobility.' },
  ankles:     { name: 'Ankles', info: 'Joint. Mobility here unlocks a deeper squat.' },
};
// Areas offered on the tightness map (spec list).
export const FEEL_REGIONS = ['neck','shoulders','chest','upperback','lowerback','hips','hipflexors','glutes','hamstrings','quads','knees','calves','ankles'];
export const FEELS = ['Tight','Stiff','Sore','Restricted','Painful','Improved'];

// ---------- exercises ----------
// cat: strength | cali | mobility | flex | balance | cardio
// mode: reps | hold | run ; side: done per side ; knee: 0 none, 1 some, 2 high knee demand
export const EX = {};
function ex(id, name, cat, o) { EX[id] = { id, name, cat, mode: 'reps', eq: 'none', p: [], s: [], m: [], knee: 0, cues: [], ...o }; }

// Push
ex('pu_wall','Wall push-up','cali',{p:['chest','triceps'],s:['shoulders','core'],eq:'wall',pose:['wallPushA','wallPushB'],cues:['Body in one line','Chest to wall','Push away'],mist:'Hips sagging or head poking forward.',breath:'In going down, out pushing up.'});
ex('pu_counter','Counter push-up','cali',{p:['chest','triceps'],s:['shoulders','core'],eq:'counter',pose:['counterPushA','counterPushB'],cues:['Hands on edge','Elbows 45°','Straight line'],mist:'Elbows flaring straight out.',breath:'In down, out up.'});
ex('pu_bench','Bench push-up','cali',{p:['chest','triceps'],s:['shoulders','core'],eq:'bench',pose:['benchPushA','benchPushB'],cues:['Hands on bench','Chest to edge','Squeeze glutes'],mist:'Half reps.',breath:'In down, out up.'});
ex('pu_low','Low incline push-up','cali',{p:['chest','triceps'],s:['shoulders','core'],eq:'step',pose:['lowPushA','lowPushB'],cues:['Hands on a step','Full range','Body stays stiff'],mist:'Hips dropping first.',breath:'In down, out up.'});
ex('pu_floor','Floor push-up','cali',{p:['chest','triceps'],s:['shoulders','core'],pose:['plankHigh','pushLow'],cues:['Hands under shoulders','Chest near floor','One straight line'],mist:'Sagging hips, half range.',breath:'In down, out up.'});
ex('pu_decline','Feet-elevated push-up','cali',{p:['chest','triceps','shoulders'],s:['core'],eq:'step',pose:['plankHigh','pushLow'],cues:['Feet on a step','Slow down','Strong push'],mist:'Losing the straight line.',breath:'In down, out up.'});
// Pull
ex('row_db','Bent-over dumbbell row','strength',{p:['lats','upperback'],s:['biceps','forearms','lowerback'],eq:'db',load:1,pose:['rowA','rowB'],cues:['Flat back','Elbows to hips','Pause at top'],mist:'Rounding the back or shrugging.',breath:'Out as you pull.'});
ex('row_1arm','Single-arm row','strength',{p:['lats','upperback'],s:['biceps','forearms'],eq:'db',load:1,side:1,pose:['row1A','row1B'],cues:['Hand on bench','Pull to hip','No twisting'],mist:'Yanking with the shoulder.',breath:'Out as you pull.'});
ex('hang','Dead hang','cali',{mode:'hold',p:['forearms','lats'],s:['shoulders'],m:['shoulders','lats'],eq:'bar',pose:['hang','hang'],cues:['Full grip','Shoulders away from ears','Breathe'],mist:'Holding your breath.',breath:'Slow and steady.'});
ex('scap_pull','Scapular pull','cali',{p:['lats','upperback'],s:['forearms'],eq:'bar',pose:['hang','scapPull'],cues:['Arms stay straight','Pull shoulders down','Small lift'],mist:'Bending the elbows.',breath:'Out as you lift.'});
ex('pull_neg','Slow-lower pull-up','cali',{p:['lats','biceps'],s:['upperback','forearms','core'],eq:'bar',pose:['pullTop','hang'],cues:['Step up to the top','Lower for 5 seconds','Stay tight'],mist:'Dropping fast.',breath:'Slow breath out on the way down.'});
ex('pull_assist','Assisted pull-up','cali',{p:['lats','biceps'],s:['upperback','forearms','core'],eq:'bar',pose:['hang','pullTop'],cues:['Band or machine assist','Chin over bar','Control down'],mist:'Kicking or swinging.',breath:'Out pulling up.'});
ex('pullup','Pull-up','cali',{p:['lats','biceps'],s:['upperback','forearms','core'],eq:'bar',pose:['hang','pullTop'],cues:['Dead hang start','Chest to bar','Control down'],mist:'Half reps.',breath:'Out pulling up.'});
// Press
ex('press_db','Dumbbell overhead press','strength',{p:['shoulders','triceps'],s:['upperback','core'],eq:'db',load:1,pose:['pressA','pressB'],cues:['Ribs down','Press straight up','Biceps by ears'],mist:'Leaning back.',breath:'Out as you press.'});
// Squat
ex('sit_stand','Chair sit-to-stand','strength',{p:['quads','glutes'],s:['core','hamstrings'],eq:'chair',knee:1,pose:['chairSit','standFwd'],cues:['Arms forward','Stand without hands','Sit back slowly'],mist:'Dropping into the chair.',breath:'Out standing up.'});
ex('squat_sup','Supported squat','strength',{p:['quads','glutes'],s:['core','adductors'],m:['hips','ankles'],eq:'counter',knee:1,pose:['supStand','supSquat'],cues:['Hold something sturdy','Sit back and down','Knees follow toes'],mist:'Heels lifting.',breath:'In down, out up.'});
ex('squat_bw','Bodyweight squat','strength',{p:['quads','glutes'],s:['core','adductors','hamstrings'],knee:2,kneeAlt:'sit_stand',pose:['standFwd','squat'],cues:['Chest tall','Hips back and down','Push the floor away'],mist:'Knees caving in.',breath:'In down, out up.'});
ex('squat_goblet','Goblet squat','strength',{p:['quads','glutes'],s:['core','adductors','upperback'],eq:'db',load:1,knee:2,kneeAlt:'sit_stand',pose:['gobletA','gobletB'],cues:['Weight at chest','Elbows inside knees','Stand tall'],mist:'Tipping forward.',breath:'In down, out up.'});
ex('squat_pause','Deep pause squat','strength',{p:['quads','glutes'],s:['core','adductors'],m:['hips','ankles'],eq:'db',load:1,knee:2,kneeAlt:'squat_goblet',pose:['gobletA','gobletDeep'],cues:['Sink low','Pause 2 seconds','Drive up'],mist:'Bouncing out of the bottom.',breath:'Breathe at the top.'});
// Lunge / single leg
ex('split_sup','Supported split squat','strength',{p:['quads','glutes'],s:['hamstrings','hips'],eq:'chair',side:1,knee:2,kneeAlt:'bridge',pose:['splitSupA','splitSupB'],cues:['Hand on a chair','Drop straight down','Front heel heavy'],mist:'Front knee collapsing inward.',breath:'In down, out up.'});
ex('split','Split squat','strength',{p:['quads','glutes'],s:['hamstrings','hips','core'],side:1,knee:2,kneeAlt:'bridge',pose:['splitTop','splitBottom'],cues:['Long stance','Back knee kisses floor','Tall chest'],mist:'Pushing off the back foot.',breath:'In down, out up.'});
ex('lunge_rev','Reverse lunge','strength',{p:['quads','glutes'],s:['hamstrings','hips','core'],side:1,knee:2,kneeAlt:'bridge_1leg',pose:['stand','splitBottom'],cues:['Step back softly','Front shin near vertical','Drive through front heel'],mist:'Slamming the back knee.',breath:'In back, out up.'});
ex('lunge_db','Weighted reverse lunge','strength',{p:['quads','glutes'],s:['hamstrings','hips','core','forearms'],eq:'db',load:1,side:1,knee:2,kneeAlt:'rdl_db',pose:['standDb','splitBottomDb'],cues:['Weights at sides','Step back softly','Stand tall'],mist:'Leaning far forward.',breath:'In back, out up.'});
ex('stepup','Step-up','strength',{p:['quads','glutes'],s:['hips','calves'],eq:'step',side:1,knee:2,kneeAlt:'bridge_1leg',pose:['stepA','stepB'],cues:['Whole foot on step','Push through the top leg','Lower slowly'],mist:'Bouncing off the bottom foot.',breath:'Out stepping up.'});
ex('sl_sit','Single-leg sit-to-stand','strength',{p:['quads','glutes'],s:['hips','core'],eq:'chair',side:1,knee:2,kneeAlt:'stepup',pose:['slSitA','slSitB'],cues:['One foot hovers','Stand on one leg','Sit with control'],mist:'Knee diving inward.',breath:'Out standing up.'});
ex('sl_box','Single-leg box squat','cali',{p:['quads','glutes'],s:['hips','core'],eq:'step',side:1,knee:2,kneeAlt:'sl_sit',pose:['slSitA','slSitB'],cues:['Low seat','Touch, don\'t rest','Slow down'],mist:'Collapsing onto the seat.',breath:'Out standing up.'});
// Hinge
ex('hinge_bw','Hip hinge','strength',{p:['hamstrings','glutes'],s:['lowerback','core'],m:['hamstrings'],pose:['hingeA','hingeB'],cues:['Soft knees','Push hips back','Flat back'],mist:'Bending the knees like a squat.',breath:'In back, out up.'});
ex('rdl_db','Romanian deadlift','strength',{p:['hamstrings','glutes'],s:['lowerback','forearms','upperback'],m:['hamstrings'],eq:'db',load:1,pose:['standDb','rdlB'],cues:['Weights close to legs','Hips back','Stand tall, squeeze'],mist:'Rounding your back.',breath:'In down, out up.'});
ex('rdl_1leg_sup','Supported single-leg RDL','strength',{p:['hamstrings','glutes'],s:['hips','lowerback','core'],eq:'chair',side:1,pose:['balSupA','slRdlSup'],cues:['Fingertips on chair','Back leg long','Hips square'],mist:'Opening the hip to the side.',breath:'In down, out up.'});
ex('rdl_1leg','Single-leg RDL','strength',{p:['hamstrings','glutes'],s:['hips','lowerback','core','calves'],eq:'db',load:1,side:1,pose:['standDb','slRdl'],cues:['Soft standing knee','Reach back leg long','Slow'],mist:'Rushing and wobbling.',breath:'In down, out up.'});
// Bridge
ex('bridge','Glute bridge','strength',{p:['glutes'],s:['hamstrings','core'],pose:['supine','bridgeUp'],cues:['Heels close','Lift hips','Squeeze 1 second'],mist:'Arching the low back.',breath:'Out lifting.'});
ex('bridge_march','Bridge march','strength',{p:['glutes'],s:['hamstrings','core','hips'],pose:['bridgeUp','bridgeMarch'],cues:['Hips stay high','Lift one knee','No rocking'],mist:'Hips dropping side to side.',breath:'Steady.'});
ex('bridge_1leg','Single-leg bridge','strength',{p:['glutes'],s:['hamstrings','core','hips'],side:1,pose:['bridge1A','bridge1B'],cues:['One leg long','Lift with the other','Hips level'],mist:'Twisting the pelvis.',breath:'Out lifting.'});
ex('bridge_db','Weighted bridge','strength',{p:['glutes'],s:['hamstrings','core'],eq:'db',load:1,pose:['supine','bridgeUp'],cues:['Weight on hips','Lift and squeeze','Slow down'],mist:'Pushing through toes.',breath:'Out lifting.'});
// Core
ex('plank_incline','Incline plank','cali',{mode:'hold',p:['core'],s:['shoulders','glutes'],eq:'counter',pose:['counterPushA','counterPushA'],cues:['Hands on counter','Straight line','Squeeze glutes'],mist:'Hips sagging.',breath:'Slow breaths.'});
ex('plank_knee','Knee plank','cali',{mode:'hold',p:['core'],s:['shoulders','glutes'],pose:['kneePlank','kneePlank'],cues:['Elbows under shoulders','Knees down','Belly tight'],mist:'Butt in the air.',breath:'Slow breaths.'});
ex('plank','Forearm plank','cali',{mode:'hold',p:['core'],s:['shoulders','glutes','quads'],pose:['forearmPlank','forearmPlank'],cues:['Elbows under shoulders','Straight line','Squeeze everything'],mist:'Hips sagging or piking.',breath:'Slow breaths.'});
ex('plank_taps','Plank shoulder taps','cali',{p:['core','obliques'],s:['shoulders','glutes'],pose:['plankHigh','plankTap'],cues:['Feet wide','Tap opposite shoulder','Hips still'],mist:'Rocking side to side.',breath:'Steady.'});
ex('side_knee','Knee side plank','cali',{mode:'hold',side:1,p:['obliques'],s:['hips','shoulders','core'],pose:['sideKnee','sideKnee'],cues:['Elbow under shoulder','Hips forward and up','Knees bent'],mist:'Hips drifting back.',breath:'Slow breaths.'});
ex('side_plank','Side plank','cali',{mode:'hold',side:1,p:['obliques'],s:['hips','shoulders','core'],pose:['sidePlank','sidePlank'],cues:['Stack your feet','Lift hips high','Long line'],mist:'Sagging toward the floor.',breath:'Slow breaths.'});
ex('side_lift','Side plank leg lift','cali',{side:1,p:['obliques','hips'],s:['shoulders','core','glutes'],pose:['sidePlank','sideLift'],cues:['Hold the plank','Lift top leg','Slow'],mist:'Losing hip height.',breath:'Steady.'});
ex('deadbug','Dead bug','cali',{p:['core'],s:['hipflexors','obliques'],pose:['deadbugA','deadbugB'],cues:['Low back on floor','Opposite arm and leg','Slow'],mist:'Back arching off the floor.',breath:'Out as you reach.'});
ex('deadbug_ext','Long-lever dead bug','cali',{p:['core'],s:['hipflexors','obliques'],pose:['deadbugA','deadbugC'],cues:['Leg fully straight','Hover the heel','Back stays down'],mist:'Rushing.',breath:'Out as you reach.'});
ex('hollow_tuck','Tuck hollow hold','cali',{mode:'hold',p:['core'],s:['hipflexors'],pose:['hollowTuck','hollowTuck'],cues:['Low back pressed down','Shoulders off floor','Knees tucked'],mist:'Neck straining forward.',breath:'Short breaths.'});
ex('hollow','Hollow body hold','cali',{mode:'hold',p:['core'],s:['hipflexors','quads'],pose:['hollow','hollow'],cues:['Banana shape','Low back down','Arms long'],mist:'Low back lifting.',breath:'Short breaths.'});
ex('birddog','Bird dog','cali',{p:['core','lowerback'],s:['glutes','shoulders'],pose:['quad','birddog'],cues:['Opposite arm and leg','Reach long','Hips level'],mist:'Arching to lift higher.',breath:'Out as you reach.'});
ex('birddog_hold','Bird dog hold','cali',{mode:'hold',side:1,p:['core','lowerback'],s:['glutes','shoulders'],pose:['birddog','birddog'],cues:['Reach long','Freeze','Hips level'],mist:'Tilting to one side.',breath:'Slow breaths.'});
ex('bear','Bear hold','cali',{mode:'hold',p:['core','quads'],s:['shoulders'],knee:1,pose:['bear','bear'],cues:['Knees hover an inch','Flat back','Push floor away'],mist:'Hips too high.',breath:'Slow breaths.'});
// Mobility — upper back / shoulders / neck
ex('catcow','Cat-cow','mobility',{m:['upperback','lowerback'],s:['core'],pose:['cow','cat'],cues:['Round up','Then arch gently','Move with breath'],mist:'Rushing.',breath:'Out rounding, in arching.'});
ex('openbook','Open-book rotation','mobility',{side:1,m:['upperback','chest'],s:['obliques'],pose:['bookA','bookB'],top:1,cues:['Knees stay stacked','Open top arm','Follow your hand'],mist:'Knees sliding apart.',breath:'Out as you open.'});
ex('quad_rot','Kneeling upper-back rotation','mobility',{side:1,m:['upperback'],s:['obliques','shoulders'],pose:['quadRotA','quadRotB'],cues:['Hand behind head','Elbow to ceiling','Hips still'],mist:'Shifting the hips.',breath:'Out rotating up.'});
ex('t_ext','Chair upper-back extension','mobility',{m:['upperback','chest'],s:[],eq:'chair',pose:['tExtA','tExtB'],cues:['Hands behind head','Lean over chair back','Ribs stay down'],mist:'Bending from the low back.',breath:'Out leaning back.'});
ex('wall_slide','Wall slide','mobility',{m:['shoulders','upperback'],p:['upperback'],s:['shoulders'],eq:'wall',front:1,pose:['goalpost','overheadY'],cues:['Back to wall','Slide arms up','Shoulders down'],mist:'Arching the low back.',breath:'Out sliding up.'});
ex('wall_angel','Wall angel','mobility',{m:['shoulders','upperback','chest'],p:['upperback'],s:['shoulders'],eq:'wall',front:1,pose:['goalpost','overheadY'],cues:['Head, back, hands on wall','Slide slowly','Stay in contact'],mist:'Hands peeling off the wall.',breath:'Out sliding up.'});
ex('chest_str','Doorway chest stretch','flex',{mode:'hold',m:['chest','shoulders'],eq:'wall',front:1,pose:['goalpost','goalpost'],cues:['Forearms on door frame','Step through gently','Tall chest'],mist:'Shrugging.',breath:'Slow breaths.'});
ex('sh_car','Shoulder circles','mobility',{side:1,m:['shoulders'],s:['upperback'],pose:['stand','armUp1'],cues:['Biggest slow circle','Arm brushes ear','Body still'],mist:'Twisting the trunk.',breath:'Steady.'});
ex('oh_supine','Lying overhead reach','mobility',{m:['shoulders','lats'],s:['core'],pose:['supineArmsUp','supineOverhead'],cues:['Low back stays down','Reach arms overhead','Slow'],mist:'Ribs flaring up.',breath:'Out reaching back.'});
ex('oh_wall','Wall overhead reach','mobility',{m:['shoulders','lats','upperback'],s:['core'],eq:'wall',pose:['wallBackA','wallBackB'],cues:['Back flat on wall','Thumbs up and back','Ribs down'],mist:'Arching off the wall.',breath:'Out reaching.'});
ex('chin_tuck','Chin tuck','mobility',{m:['neck'],s:['upperback'],pose:['chinA','chinB'],cues:['Eyes level','Slide chin straight back','Hold 2 seconds'],mist:'Tipping the head down.',breath:'Easy.'});
// Mobility — hips / legs
ex('hf_stretch','Half-kneeling hip flexor stretch','flex',{mode:'hold',side:1,m:['hipflexors','quads'],s:['glutes'],knee:1,kneeAlt:'hf_stand',pose:['halfKneel','halfKneel'],cues:['Pad under knee','Tuck tailbone','Squeeze back glute'],mist:'Arching the low back.',breath:'Slow breaths.'});
ex('hf_stand','Standing hip flexor stretch','flex',{mode:'hold',side:1,m:['hipflexors'],s:['glutes'],pose:['hfStand','hfStand'],cues:['Long split stance','Tuck tailbone','Back heel up'],mist:'Leaning forward.',breath:'Slow breaths.'});
ex('n90','90/90 hip switches','mobility',{m:['hips','glutes','adductors'],s:['core'],front:1,knee:1,kneeAlt:'butterfly',pose:['n90A','n90B'],cues:['Hands behind you','Knees windshield-wiper','Slow'],mist:'Forcing knees down.',breath:'Steady.'});
ex('n90_lean','90/90 forward lean','flex',{mode:'hold',side:1,m:['hips','glutes'],front:1,knee:1,kneeAlt:'fig4',pose:['n90A','n90A'],cues:['Tall chest','Lean over front shin','Only to mild stretch'],mist:'Rounding to reach lower.',breath:'Slow breaths.'});
ex('fig4','Lying figure-4 stretch','flex',{mode:'hold',side:1,m:['glutes','hips'],pose:['fig4','fig4'],cues:['Ankle over knee','Pull thigh in','Relax shoulders'],mist:'Lifting the head.',breath:'Slow breaths.'});
ex('butterfly','Butterfly stretch','flex',{mode:'hold',m:['adductors','hips'],front:1,pose:['butterfly','butterfly'],cues:['Soles together','Sit tall','Let knees hang, never push'],mist:'Pressing knees down.',breath:'Slow breaths.'});
ex('cl_sup','Supported cross-legged sit','flex',{mode:'hold',m:['hips','adductors','glutes'],s:['lowerback'],eq:'cushion',front:1,pose:['crossSup','crossSup'],cues:['Sit on a cushion','Back near a wall','Knees relaxed'],mist:'Slumping.',breath:'Slow breaths.'});
ex('cl_low','Cross-legged sit, low cushion','flex',{mode:'hold',m:['hips','adductors','glutes'],s:['lowerback','core'],eq:'cushion',front:1,pose:['crossSup','crossSup'],cues:['Thin cushion','Sit tall, no wall','Switch legs halfway'],mist:'Forcing knees down.',breath:'Slow breaths.'});
ex('cl_free','Cross-legged sit','flex',{mode:'hold',m:['hips','adductors','glutes'],s:['lowerback','core'],front:1,pose:['cross','cross'],cues:['On the floor','Sit tall','Switch legs halfway'],mist:'Holding through knee pain.',breath:'Slow breaths.'});
ex('slr','Active leg raise','mobility',{side:1,m:['hamstrings'],p:['hipflexors'],s:['core'],pose:['slrA','slrB'],cues:['Other leg flat','Lift straight leg','Lower slowly'],mist:'Bending the knee to go higher.',breath:'Out lifting.'});
ex('fold_bent','Bent-knee forward fold','flex',{mode:'hold',m:['hamstrings','lowerback','calves'],pose:['foldBent','foldBent'],cues:['Soft knees','Hang heavy','Slowly straighten a little'],mist:'Bouncing.',breath:'Slow breaths.'});
ex('fold','Forward fold','flex',{mode:'hold',m:['hamstrings','lowerback','calves'],pose:['fold','fold'],cues:['Hinge at hips','Reach for toes','Stop at mild stretch'],mist:'Locking knees hard.',breath:'Slow breaths.'});
ex('toe_reach','Toe-touch reach','mobility',{m:['hamstrings','lowerback'],s:['core'],pose:['stand','fold'],cues:['Roll down slowly','Touch, pause','Roll up'],mist:'Bouncing to reach.',breath:'Out going down.'});
ex('ankle_rock','Ankle rock','mobility',{side:1,m:['ankles','calves'],knee:1,kneeAlt:'calf_str',pose:['ankleA','ankleB'],cues:['Heel stays down','Knee over little toe','Rock forward'],mist:'Heel lifting.',breath:'Easy.'});
ex('calf_str','Wall calf stretch','flex',{mode:'hold',side:1,m:['calves','ankles'],eq:'wall',pose:['calfStr','calfStr'],cues:['Back heel down','Back knee straight','Lean in'],mist:'Back foot turned out.',breath:'Slow breaths.'});
ex('calf_raise','Calf raise','strength',{p:['calves'],s:['ankles','shins'],pose:['stand','calfUp'],cues:['Rise tall','Pause at top','Lower slowly'],mist:'Bouncing.',breath:'Out rising.'});
ex('knee_lift','Standing hip circle','mobility',{side:1,m:['hips','hipflexors'],s:['core','glutes'],eq:'chair',pose:['balSupA','balSupB'],cues:['Hold a chair','Knee up, out, back','Slow big circle'],mist:'Leaning the trunk.',breath:'Steady.'});
// Deep squat
ex('ds_sup','Supported deep squat hold','mobility',{mode:'hold',m:['hips','ankles','adductors'],s:['quads','glutes'],eq:'counter',knee:2,kneeAlt:'squat_sup',pose:['supDeep','supDeep'],cues:['Hold something sturdy','Sink as low as comfy','Heels down'],mist:'Forcing depth.',breath:'Slow breaths.'});
ex('ds_heel','Heels-raised deep squat hold','mobility',{mode:'hold',m:['hips','ankles','adductors'],s:['quads','glutes','core'],eq:'wedge',knee:2,kneeAlt:'ds_sup',pose:['deepHeel','deepHeel'],cues:['Heels on a book','Chest tall','Elbows open knees'],mist:'Collapsing the chest.',breath:'Slow breaths.'});
ex('ds_free','Deep squat hold','mobility',{mode:'hold',m:['hips','ankles','adductors'],s:['quads','glutes','core'],knee:2,kneeAlt:'ds_heel',pose:['deepSquat','deepSquat'],cues:['Feet flat','Sit between heels','Relax and breathe'],mist:'Heels popping up.',breath:'Slow breaths.'});
// Floor to stand
ex('kneel_trans','Kneeling transitions','cali',{p:['quads','glutes'],s:['core','hips'],eq:'chair',knee:2,kneeAlt:'sit_stand',seq:['tallKneel','halfKneelSup','standSup'],cues:['Pad under knees','Step one foot up','Stand, reverse'],mist:'Twisting the front knee.',breath:'Out standing.'});
ex('low_rise','Rise from a low step','cali',{p:['quads','glutes'],s:['core'],eq:'step',knee:2,kneeAlt:'sit_stand',pose:['lowSit','standFwd'],cues:['Sit on a low step','Lean forward','Stand without hands'],mist:'Rocking for momentum.',breath:'Out standing.'});
ex('fts_2','Floor to stand, two hands','cali',{p:['quads','glutes','core'],s:['shoulders','hips'],knee:2,kneeAlt:'low_rise',seq:['floorSit2','halfKneelHands','stand'],cues:['Roll to hands and knees','Step one foot up','Push to stand'],mist:'Rushing.',breath:'Out standing.'});
ex('fts_1','Floor to stand, one hand','cali',{p:['quads','glutes','core'],s:['shoulders','hips'],knee:2,kneeAlt:'fts_2',seq:['floorSit1','halfKneel0','stand'],cues:['One hand on the floor','Step through','Stand tall'],mist:'Using momentum.',breath:'Out standing.'});
ex('fts_0','Floor to stand, no hands','cali',{p:['quads','glutes','core'],s:['hips','adductors'],knee:2,kneeAlt:'fts_1',seq:['floorSit0','halfKneel0','stand'],cues:['Cross-legged or kneeling','Lean forward','Stand, hands free'],mist:'Knees diving in.',breath:'Out standing.'});
// Balance
ex('bal_sup','Supported single-leg stand','balance',{mode:'hold',side:1,p:['hips'],s:['calves','core','ankles'],eq:'chair',pose:['balSupB','balSupB'],cues:['Fingertips on chair','Lift one foot','Stand tall'],mist:'Leaning on the chair.',breath:'Easy.'});
ex('bal','Single-leg stand','balance',{mode:'hold',side:1,p:['hips'],s:['calves','core','ankles'],pose:['bal','bal'],cues:['Eyes on one spot','Soft knee','Hips level'],mist:'Locking the knee.',breath:'Easy.'});
ex('bal_head','Single-leg stand, head turns','balance',{mode:'hold',side:1,p:['hips'],s:['calves','core','ankles','neck'],pose:['bal','bal'],cues:['Balance first','Turn head slowly','Left, right'],mist:'Speeding up.',breath:'Easy.'});
ex('bal_reach','Single-leg reach','balance',{side:1,p:['hips','glutes'],s:['hamstrings','calves','core'],pose:['bal','balReach'],cues:['Hinge forward','Reach one hand','Return tall'],mist:'Dropping the chest fast.',breath:'Steady.'});
// Cardio
ex('walk','Brisk walk','cardio',{mode:'run',p:['calves','glutes'],s:['quads','hamstrings','hips'],pose:['walkA','walkB'],cues:['Tall posture','Quick steps','Can still talk'],mist:'Overstriding.',breath:'Easy.'});
ex('runwalk','Run / walk','cardio',{mode:'run',p:['calves','quads','glutes'],s:['hamstrings','hips','core'],knee:2,kneeAlt:'walk',pose:['runA','runB'],cues:['Easy pace','Short quick steps','Can still talk'],mist:'Running too fast.',breath:'Talk-test pace.'});
ex('run','Easy run','cardio',{mode:'run',p:['calves','quads','glutes'],s:['hamstrings','hips','core'],knee:2,kneeAlt:'walk',pose:['runA','runB'],cues:['Conversational pace','Relax shoulders','Light feet'],mist:'Starting too fast.',breath:'Talk-test pace.'});

// ---------- skill tracks ----------
// level: [exId, sets, lo, hi] (reps or seconds); w = weighted double progression
function L(e, sets, lo, hi, x = {}) { return { ex: e, sets, lo, hi, ...x }; }
export const TRACKS = {
  pushup: { name: 'Push-ups', cat: 'cali', tree: 'Calisthenics', goal: 'Proper floor push-ups', regions: ['chest','triceps','shoulders'], levels: [
    L('pu_wall',2,8,15), L('pu_counter',3,6,12), L('pu_bench',3,6,12), L('pu_low',3,5,10), L('pu_floor',3,1,5,{label:'First floor push-up'}),
    L('pu_floor',3,5,10,{label:'5 floor push-ups'}), L('pu_floor',3,10,15,{label:'10 floor push-ups'}), L('pu_decline',3,5,12) ] },
  pull: { name: 'Pull-ups', cat: 'strength', tree: 'Calisthenics', goal: 'Unassisted pull-up', regions: ['lats','upperback','biceps'], levels: [
    L('row_db',3,8,12,{w:1,adv:10}), L('row_1arm',3,8,12,{w:1,adv:15}), L('hang',3,10,30,{need:'bar'}), L('scap_pull',3,5,10,{need:'bar'}),
    L('pull_neg',3,2,5,{need:'bar'}), L('pull_assist',3,3,8,{need:'bar'}), L('pullup',3,1,5,{need:'bar',label:'First pull-up'}) ] },
  press: { name: 'Overhead press', cat: 'strength', tree: 'Strength', goal: 'Strong shoulders and arms', regions: ['shoulders','triceps'], levels: [ L('press_db',3,8,12,{w:1}) ] },
  squat: { name: 'Squats', cat: 'strength', tree: 'Calisthenics', goal: 'Strong, controlled squat', regions: ['quads','glutes'], levels: [
    L('sit_stand',2,8,12), L('squat_sup',3,8,12), L('squat_bw',3,8,15), L('squat_goblet',3,8,12,{w:1,adv:20}), L('squat_pause',3,6,10,{w:1}) ] },
  lunge: { name: 'Lunges', cat: 'strength', tree: 'Calisthenics', goal: 'Strong single-leg control', regions: ['quads','glutes','hips'], levels: [
    L('split_sup',2,5,10), L('split',3,6,10), L('lunge_rev',3,6,12), L('lunge_db',3,6,10,{w:1}) ] },
  slsquat: { name: 'Single-leg squat', cat: 'cali', tree: 'Calisthenics', goal: 'Single-leg squat to a box', regions: ['quads','glutes','hips'], after: ['squat', 3], levels: [
    L('stepup',2,6,10), L('sl_sit',2,3,8), L('sl_box',3,3,8) ] },
  hinge: { name: 'Hip hinge', cat: 'strength', tree: 'Strength', goal: 'Strong hamstrings and glutes', regions: ['hamstrings','glutes','lowerback'], levels: [
    L('hinge_bw',2,8,12), L('rdl_db',3,8,12,{w:1,adv:20}), L('rdl_1leg_sup',3,5,8), L('rdl_1leg',3,5,8,{w:1}) ] },
  bridge: { name: 'Glute bridges', cat: 'strength', tree: 'Calisthenics', goal: 'Strong glutes', regions: ['glutes','hamstrings'], levels: [
    L('bridge',2,10,15), L('bridge_march',3,8,16), L('bridge_1leg',3,5,10), L('bridge_db',3,8,15,{w:1}) ] },
  plank: { name: 'Planks', cat: 'cali', tree: 'Calisthenics', goal: '60-second plank', regions: ['core'], levels: [
    L('plank_incline',2,15,30), L('plank_knee',2,15,30), L('plank',2,15,30,{label:'30-second plank'}), L('plank',2,30,45), L('plank',2,45,60,{label:'60-second plank'}), L('plank_taps',3,8,16) ] },
  sideplank: { name: 'Side planks', cat: 'cali', tree: 'Calisthenics', goal: '30-second side plank', regions: ['obliques','hips'], levels: [
    L('side_knee',2,10,20), L('side_plank',2,10,30), L('side_lift',2,5,10) ] },
  hollow: { name: 'Hollow body', cat: 'cali', tree: 'Calisthenics', goal: 'Hollow body hold', regions: ['core'], levels: [
    L('deadbug',2,6,12), L('deadbug_ext',2,6,12), L('hollow_tuck',3,10,25), L('hollow',3,10,30) ] },
  corestab: { name: 'Core stability', cat: 'cali', tree: 'Calisthenics', goal: 'Steady trunk control', regions: ['core','lowerback'], levels: [
    L('birddog',2,6,12), L('birddog_hold',2,10,20), L('bear',3,10,30) ] },
  balance: { name: 'Balance', cat: 'balance', tree: 'Functional', goal: 'Steady on one leg', regions: ['hips','ankles','calves'], levels: [
    L('bal_sup',2,15,30), L('bal',2,10,30,{label:'30-second balance'}), L('bal',2,30,45), L('bal_head',2,15,30), L('bal_reach',2,5,10) ] },
  crosslegged: { name: 'Cross-legged sitting', cat: 'flex', tree: 'Functional', goal: 'Sit cross-legged comfortably', regions: ['hips','adductors','glutes'], levels: [
    L('cl_sup',2,30,60), L('butterfly',2,30,60), L('cl_low',2,30,90), L('cl_free',2,30,90,{label:'Cross-legged without support'}), L('cl_free',1,120,300,{label:'5 comfortable minutes'}) ] },
  floorstand: { name: 'Floor to standing', cat: 'cali', tree: 'Functional', goal: 'Stand up without hands', regions: ['quads','glutes','core'], levels: [
    L('sit_stand',2,8,12), L('kneel_trans',2,3,6), L('low_rise',2,5,10), L('fts_2',2,2,5), L('fts_1',2,2,5,{label:'One hand only'}), L('fts_0',2,1,5,{label:'No hands'}) ] },
  deepsquat: { name: 'Deep squat', cat: 'mobility', tree: 'Functional', goal: 'Comfortable deep squat', regions: ['hips','ankles','adductors'], levels: [
    L('squat_sup',2,6,10), L('ds_sup',2,15,40), L('ds_heel',2,15,40), L('ds_free',2,15,60,{label:'Free deep squat'}) ] },
  toetouch: { name: 'Toe touch', cat: 'flex', tree: 'Functional', goal: 'Touch toes comfortably', regions: ['hamstrings','lowerback','calves'], levels: [
    L('slr',2,6,10), L('fold_bent',2,20,40), L('fold',2,20,45), L('toe_reach',2,5,10,{label:'Comfortable toe touch'}) ] },
  hips: { name: 'Hip mobility', cat: 'mobility', tree: 'Functional', goal: 'Hips that move freely', regions: ['hips','hipflexors','glutes'], levels: [
    L('hf_stretch',2,20,40), L('n90',2,6,10), L('n90_lean',2,20,40), L('knee_lift',2,5,8) ] },
  tspine: { name: 'Upper-back rotation', cat: 'mobility', tree: 'Functional', goal: 'A mobile upper back', regions: ['upperback','chest'], levels: [
    L('catcow',2,8,10), L('openbook',2,6,10), L('quad_rot',2,6,10), L('t_ext',2,6,10) ] },
  shoulders: { name: 'Shoulder mobility', cat: 'mobility', tree: 'Functional', goal: 'Free-moving shoulders', regions: ['shoulders','upperback','chest'], levels: [
    L('chest_str',2,20,40), L('wall_slide',2,8,12), L('sh_car',2,4,6), L('wall_angel',2,8,12) ] },
  overhead: { name: 'Overhead reach', cat: 'mobility', tree: 'Functional', goal: 'Arms overhead with ease', regions: ['shoulders','lats'], levels: [
    L('oh_supine',2,8,12), L('wall_slide',2,8,12), L('oh_wall',2,6,10) ] },
  ankle: { name: 'Ankle mobility', cat: 'mobility', tree: 'Functional', goal: 'Ankles that allow a deep squat', regions: ['ankles','calves'], levels: [
    L('calf_str',2,20,40), L('ankle_rock',2,8,12), L('calf_raise',2,10,15) ] },
  neck: { name: 'Posture reset', cat: 'mobility', tree: 'Functional', goal: 'Comfortable neck and posture', regions: ['neck','upperback'], levels: [ L('chin_tuck',2,6,10) ] },
  run: { name: 'Running', cat: 'cardio', tree: 'Endurance', goal: 'Continuous 5K, then under 30 minutes', regions: ['calves','quads','glutes'], levels: [
    { walk: 1, label: 'Brisk walk' }, { r: 1, w: 2, label: 'Run 1 min' }, { r: 1.5, w: 2, label: 'Run 90 sec' }, { r: 2, w: 2, label: 'Run 2 min' },
    { r: 3, w: 2, label: 'Run 3 min' }, { r: 4, w: 2, label: 'Run 4 min' }, { r: 5, w: 2, label: 'Run 5 min' }, { r: 6, w: 1.5, label: 'Run 6 min' },
    { r: 8, w: 1.5, label: 'Run 8 min' }, { r: 10, w: 1, label: 'Run 10 min' }, { c: 12, label: '12 min nonstop' }, { c: 15, label: '15 min nonstop' },
    { c: 20, label: '20 min nonstop' }, { c: 25, label: '25 min nonstop' }, { c: 30, label: '30 min nonstop' }, { c: 40, label: 'Continuous 5K' } ] },
};
for (const [id, t] of Object.entries(TRACKS)) t.id = id;

export const UNIT = (lv) => lv.ex && EX[lv.ex].mode === 'hold' ? 'sec' : 'reps';
export function levelName(tid, i) { const lv = TRACKS[tid].levels[i]; return lv.label || (lv.ex ? EX[lv.ex].name : ''); }
export function levelReq(tid, i) {
  const lv = TRACKS[tid].levels[i];
  if (tid === 'run') return 'Finish it twice at an easy, talking pace';
  const u = UNIT(lv), w = lv.w ? (lv.adv ? ` at ${lv.adv} lb` : ' — keeps adding weight') : '';
  return `${lv.sets}×${lv.hi} ${u}${w}, two sessions, good form, comfortable` + (lv.need ? ' · needs a pull-up bar' : '');
}

// ---------- weekly template (0 = Sunday) ----------
export const WEEK = {
  1: { name: 'Strength + Mobility', focus: 'Strength', blocks: [['strengthA', 20], ['mobility', 10]] },
  2: { name: 'Endurance + Mobility', focus: 'Endurance', blocks: [['run', 15], ['mobility', 15]] },
  3: { name: 'Flexibility + Calisthenics', focus: 'Flexibility', blocks: [['flex', 20], ['cali', 10]] },
  4: { name: 'Strength + Mobility', focus: 'Strength', blocks: [['strengthB', 20], ['mobility', 10]] },
  5: { name: 'Endurance + Mobility', focus: 'Endurance', blocks: [['run', 15], ['mobility', 15]] },
  6: { name: 'Family run / walk', focus: 'Endurance', optional: true, blocks: [['runLong', 30]] },
  0: { name: 'Recovery', focus: 'Recovery', recovery: true, optional: true, blocks: [['mobility', 10]] },
};

// ---------- assessment ----------
export const RESP = [['easy','Easy'],['challenging','Challenging'],['partial','Partially'],['cannot','Cannot yet'],['discomfort','Discomfort'],['unsure','Not sure']];
export const TESTS = [
  { id: 'exp', cat: 'Exercise experience', q: 'Exercise lately?', opts: [['new','Brand new'],['onoff','On and off'],['was','Used to be consistent']] },
  { id: 'knee', cat: 'Joint comfort', q: 'Left knee lately?', opts: [['none','Feels fine'],['sometimes','Sometimes achy'],['often','Often bothers me'],['now','Hurts right now']] },
  { id: 'pu1', cat: 'Upper-body strength', q: '10 wall push-ups', ex: 'pu_wall', then: { easy: 'pu2' } },
  { id: 'pu2', cat: 'Upper-body strength', q: '8 counter push-ups', ex: 'pu_counter', then: { easy: 'pu3' }, sub: 1 },
  { id: 'pu3', cat: 'Calisthenics ability', q: '1 floor push-up', ex: 'pu_floor', then: { easy: 'pu4' }, sub: 1 },
  { id: 'pu4', cat: 'Calisthenics ability', q: 'How many floor push-ups in a row?', ex: 'pu_floor', opts: [['2','1–2'],['4','3–5'],['7','6–9'],['10','10+']], sub: 1 },
  { id: 'sq1', cat: 'Lower-body strength', q: 'Stand from a chair 5 times, no hands', ex: 'sit_stand', then: { easy: 'sq2' } },
  { id: 'sq2', cat: 'Lower-body strength', q: '10 controlled squats', ex: 'squat_bw', sub: 1 },
  { id: 'bridge', cat: 'Lower-body strength', q: '10 glute bridges', ex: 'bridge' },
  { id: 'hinge', cat: 'Functional movement', q: '8 hip hinges, flat back', ex: 'hinge_bw' },
  { id: 'plank', cat: 'Core strength', q: 'Comfortable plank hold?', ex: 'plank', opts: [['0','Not yet'],['10','Under 15 sec'],['20','15–30 sec'],['35','30–45 sec'],['50','45–60 sec'],['60','60+ sec']] },
  { id: 'cross', cat: 'Hip mobility', q: 'Sit cross-legged for 30 seconds', ex: 'cl_free' },
  { id: 'dsq', cat: 'Hip mobility', q: 'Hold a supported deep squat, 15 seconds', ex: 'ds_sup' },
  { id: 'fts', cat: 'Functional movement', q: 'Getting up from the floor, you need…', ex: 'fts_2', opts: [['furn','Furniture'],['two','Two hands'],['one','One hand'],['none','No hands'],['unsure','Not sure']] },
  { id: 'toe', cat: 'Hamstring flexibility', q: 'Reach for your toes. Fingers reach…', ex: 'fold', opts: [['knee','Knees'],['shin','Shins'],['ankle','Ankles'],['toes','Toes'],['palms','Palms flat']] },
  { id: 'oh', cat: 'Shoulder mobility', q: 'Back on a wall, arms overhead', ex: 'oh_wall' },
  { id: 'book', cat: 'Upper-back mobility', q: 'Open-book rotation, 5 each side', ex: 'openbook' },
  { id: 'ank', cat: 'Ankle mobility', q: 'Toes a fist from a wall. Knee touches the wall, heel down?', ex: 'ankle_rock', opts: [['no','No'],['barely','Barely'],['yes','Yes, easily']] },
  { id: 'bal', cat: 'Balance', q: 'One-leg balance, best side', ex: 'bal', opts: [['3','Under 5 sec'],['10','5–15 sec'],['22','15–30 sec'],['30','30+ sec']] },
  { id: 'jog', cat: 'Cardiovascular endurance', q: 'Easy jog without stopping?', ex: 'runwalk', opts: [['0','Not yet'],['1','About 1 min'],['3','2–3 min'],['5','About 5 min'],['10','About 10 min'],['15','15+ min']] },
];
export const TEST = Object.fromEntries(TESTS.map(t => [t.id, t]));
export const BASELINE_LABEL = {
  plank: v => ({ 0: 'Not yet', 10: 'Under 15 sec', 20: '15–30 sec', 35: '30–45 sec', 50: '45–60 sec', 60: '60+ sec' })[v],
  toe: v => ({ knee: 'Knees', shin: 'Shins', ankle: 'Ankles', toes: 'Toes', palms: 'Palms flat' })[v],
  bal: v => ({ 3: 'Under 5 sec', 10: '5–15 sec', 22: '15–30 sec', 30: '30+ sec' })[v],
  jog: v => ({ 0: 'Not yet', 1: '1 min', 3: '2–3 min', 5: '5 min', 10: '10 min', 15: '15+ min' })[v],
  fts: v => ({ furn: 'Furniture', two: 'Two hands', one: 'One hand', none: 'No hands', unsure: 'Not sure' })[v],
};

// ---------- achievements (unlocked only from recorded data; see engine.checkAchievements) ----------
export const ACH = [
  ['first','First Steps','Complete first workout'], ['flex','Finding Your Flex','Improve a flexibility assessment'],
  ['floor','Floor Freedom','Sit cross-legged without support'], ['nohands','No Hands','Stand from the floor without hands'],
  ['pushup','Strong Foundations','First floor push-up'], ['plank60','Core Control','Hold a 60-second plank'],
  ['balance','Better Balance','Improve a balance assessment'], ['toes','Touchdown','Comfortably touch toes'],
  ['hip','Hip Freedom','Level up hip mobility'], ['mile','Unstoppable','Run 12 minutes nonstop (about a mile)'],
  ['5k','5K Finisher','Complete a 5K'], ['sub30','Breaking 30','Run a 5K under 30 minutes'],
  ['coke1','Coke-Free','First confirmed Coke-free day'], ['coke3','Three in a Row','3 Coke-free days in a row'], ['coke7','Coke-Free Week','7 Coke-free days in a row'],
  ['coke30','30 Days Free','30 Coke-free days'], ['c100','100 Avoided','100 Cokes avoided'],
  ['s25','$25 Saved','Save $25'], ['s50','$50 Saved','Save $50'], ['s100','Money in the Bank','Save $100'], ['s500','$500 Saved','Save $500'], ['s1000','$1,000 Saved','Save $1,000'],
  ['w10','Ten Down','Complete 10 workouts'], ['w50','Fifty Strong','Complete 50 workouts'],
].map(([id, name, desc]) => ({ id, name, desc }));

// ---------- motivation ----------
export const MOTIV_Q = [
  { id: 'why', q: 'Why get healthier?', opts: ['Keep up with my kids','Feel good in my body','Stay independent as I age','More energy','Less stiffness','Feel strong'] },
  { id: 'feel', q: 'How should your body feel?', opts: ['Loose','Strong','Light','Energetic','Capable','Pain-free'] },
  { id: 'abil', q: 'Abilities you want most?', opts: ['Sit on the floor easily','Get up without hands','Touch my toes','Real push-ups','A pull-up','Run a 5K'] },
  { id: 'lose', q: 'What derails you?', opts: ['Too many decisions','Busy mornings','Slow results','Getting bored','Feeling sore','Missing a day'] },
  { id: 'proud', q: 'Proud in six months if…', opts: ['I stayed consistent','I ran the 5K','I move without stiffness','I did a push-up','I cut the Coke','My clothes fit better'] },
  { id: 'style', q: 'Encouragement style?', opts: ['Calm and steady','High energy','Just the facts','Playful'] },
];
export const MESSAGES = {
  morning: ['Your 30 minutes. Your future.', 'You don\'t need motivation. Just start.', 'Open. Follow. Improve. Repeat.', 'Five minutes counts.'],
  day: ['Move freely. Get stronger. Go further.', 'Tight hips? Take two minutes.', 'Build a body that moves well.', 'Progress, not perfection.'],
  evening: ['Recovery is progress too.', 'Invest in your future self.', 'You\'re training for the life you want.'],
  recovery: ['Recovery is progress too.', 'Rest day. Muscles rebuild today.'],
};

// ---------- workday movement ----------
export const BREAKS = [
  { id: 'upper', name: 'Upper-back reset', mins: 2, items: [['t_ext', 45], ['chin_tuck', 30], ['wall_slide', 45]] },
  { id: 'hips', name: 'Hip opener', mins: 2, items: [['hf_stand', 60], ['knee_lift', 60]] },
  { id: 'shoulders', name: 'Shoulder loosen-up', mins: 2, items: [['sh_car', 45], ['chest_str', 45], ['chin_tuck', 30]] },
  { id: 'stretch', name: 'Full stretch', mins: 4, items: [['catcow', 45], ['openbook', 60], ['hf_stand', 60], ['fold_bent', 45], ['calf_str', 30]] },
];

// ---------- nutrient & lab education (general information, not medical advice) ----------
export const NUTRIENTS = [
  ['Vitamin D','Supports bones, muscle function and immunity.','Sunlight, fatty fish, fortified milk, eggs.','Little sun exposure, northern winters, low intake.','When a blood test shows a low level; dose is set by your provider.','Should I have my 25-OH vitamin D checked?'],
  ['Vitamin B12','Needed for red blood cells and nerves.','Meat, fish, dairy, eggs, fortified foods.','Low animal-food intake, some medications, absorption issues.','When intake or lab levels are low.','Could any of my medications affect B12?'],
  ['Iron','Carries oxygen in blood; low iron can mean fatigue.','Red meat, beans, lentils, spinach, fortified cereal.','Heavy periods, low intake, ongoing fatigue.','Only when labs confirm it — extra iron can be harmful.','Should iron studies be part of my labs?'],
  ['Ferritin','A blood marker of stored iron, not a nutrient you eat.','Reflects iron intake over time.','Fatigue, heavy periods, starting endurance training.','Guides whether iron is needed; your provider interprets it.','What ferritin level is right for me?'],
  ['Magnesium','Involved in muscle and nerve function and sleep.','Nuts, seeds, beans, whole grains, leafy greens.','Low intake of those foods, some medications.','Sometimes for low intake; can interact with medications.','Is magnesium safe with what I take?'],
  ['Calcium','Builds and maintains bone.','Dairy, fortified alternatives, canned fish with bones, greens.','Low dairy intake, bone-health concerns.','When diet falls short; food first.','Am I getting enough calcium from food?'],
  ['Folate','Needed to make new cells and red blood cells.','Leafy greens, beans, citrus, fortified grains.','Low vegetable intake, pregnancy planning.','Commonly advised before and during pregnancy.','Do I need folate beyond my diet?'],
  ['Omega-3','Fats that support heart and brain health.','Salmon, sardines, walnuts, flax, chia.','Rarely eating fish.','If you eat little fish; discuss with blood thinners.','Would an omega-3 supplement make sense for me?'],
  ['Creatine','Helps muscles produce quick energy; well studied for strength training.','Meat and fish (small amounts).','Not a deficiency issue; it is an optional training aid.','Often used with strength training; check kidney history first.','Is creatine appropriate for me?'],
  ['Protein','Building block for muscle repair and recovery.','Meat, fish, eggs, dairy, beans, tofu.','Low appetite, skipping meals, hard training.','Powders are just convenient food when meals fall short.','Is my protein target right for me?'],
].map(([name, does, sources, evalWhy, supp, ask]) => ({ name, does, sources, evalWhy, supp, ask }));
export const LAB_INFO = [
  ['CBC','Counts red cells, white cells and platelets. Screens for anemia and more.'],
  ['Comprehensive metabolic panel','Kidney and liver markers, electrolytes and blood sugar.'],
  ['Ferritin and iron studies','Iron stores and iron in circulation.'],
  ['Vitamin D','25-hydroxy vitamin D level.'],
  ['Vitamin B12','B12 level in blood.'],
  ['Folate','Folate level in blood.'],
  ['TSH','Thyroid screening test; thyroid affects energy and weight.'],
  ['Hemoglobin A1c','Average blood sugar over about three months.'],
  ['Lipid panel','Cholesterol and triglycerides.'],
];
export const DEFAULT_REMINDERS = [
  ['06:55','Prepare for workout','workout',true], ['07:00','Start workout','workout',true], ['10:00','Mobility and hydration','mobility',false],
  ['12:00','Protein and nutrition','nutrition',false], ['13:30','Walking desk','movement',false], ['15:00','Mobility and Coke goal','coke',true],
  ['17:00','Hydration','hydration',false], ['20:00','Daily progress check-in','checkin',true], ['21:00','Recovery','recovery',false],
].map(([time, label, cat, on], i) => ({ id: 'r' + i, time, label, cat, on }));
