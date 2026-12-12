/* EPO Motion Tools — original implementation, MIT. ExtendScript ES3. */
var EPO = (function () {
    function prop(o,n){return o.property(n);}
    function tr(l,n){return prop(prop(l,'ADBE Transform Group'),n);}
    function comp(){var c=app.project&&app.project.activeItem;if(!(c instanceof CompItem))throw Error('Open a composition first.');return c;}
    function bound(n,lo,hi,d){n=Number(n);return isFinite(n)?Math.max(lo,Math.min(hi,n)):d;}
    function ease(p,k,influence){var count=1,t=p.propertyValueType;
        if(t===PropertyValueType.TwoD)count=2;else if(t===PropertyValueType.ThreeD)count=3;
        var a=[],i;for(i=0;i<count;i++)a.push(new KeyframeEase(0,influence));
        p.setInterpolationTypeAtKey(k,KeyframeInterpolationType.BEZIER,KeyframeInterpolationType.BEZIER);
        p.setTemporalEaseAtKey(k,a,a);
    }
    function keys(p,t0,v0,t1,v1,inf){p.setValueAtTime(t0,v0);p.setValueAtTime(t1,v1);ease(p,1,inf);ease(p,2,inf);}
    function rect(c,name,x,y,w,h,r,col,opacity,stroke){
        var l=c.layers.addShape();l.name=name;var root=prop(l,'ADBE Root Vectors Group');var g=root.addProperty('ADBE Vector Group');var v=prop(g,'ADBE Vectors Group');
        var p=v.addProperty('ADBE Vector Shape - Rect');prop(p,'ADBE Vector Rect Size').setValue([w,h]);prop(p,'ADBE Vector Rect Roundness').setValue(r);
        var f=v.addProperty('ADBE Vector Graphic - Fill');prop(f,'ADBE Vector Fill Color').setValue([col[0],col[1],col[2],1]);prop(f,'ADBE Vector Fill Opacity').setValue(opacity);
        if(stroke){var s=v.addProperty('ADBE Vector Graphic - Stroke');prop(s,'ADBE Vector Stroke Color').setValue([stroke[0],stroke[1],stroke[2],1]);prop(s,'ADBE Vector Stroke Width').setValue(1.5);prop(s,'ADBE Vector Stroke Opacity').setValue(65);}
        tr(l,'ADBE Position').setValue([x,y]);return l;
    }
    function text(c,name,content,x,y,size,col){var l=c.layers.addText(content);l.name=name;var p=prop(prop(l,'ADBE Text Properties'),'ADBE Text Document');var d=p.value;d.fontSize=size;d.fillColor=col;d.applyFill=true;d.applyStroke=false;d.justification=ParagraphJustification.LEFT_JUSTIFY;p.setValue(d);tr(l,'ADBE Position').setValue([x,y]);return l;}
    function makeCard(name,kind,light,duration){var c=app.project.items.addComp(name,560,330,1,duration,30);var ink=light?[.09,.12,.19]:[.94,.96,1],muted=light?[.31,.38,.49]:[.55,.64,.77],base=light?[.94,.96,.99]:[.10,.14,.22],accent=light?[.23,.32,.82]:[.42,.53,1];
        rect(c,'Soft depth',280,174,540,306,32,[.015,.02,.04],24);
        rect(c,'Card surface',280,165,540,306,30,base,100,light?[.72,.78,.87]:[.29,.36,.52]);
        rect(c,'Highlight',280,20,460,2,1,[1,1,1],45);
        text(c,'Eyebrow',kind===0?'ANALYTICS':kind===1?'WORKSPACE':'PERFORMANCE',38,56,18,muted);
        text(c,'Metric',kind===0?'128.4k':kind===1?'Create.':'98.6%',38,119,51,ink);
        text(c,'Description',kind===0?'Total impressions':kind===1?'Everything in one place':'System efficiency',40,151,19,muted);
        var i,h; if(kind===0){for(i=0;i<8;i++){h=[42,65,51,80,68,100,91,122][i];rect(c,'Bar '+(i+1),60+i*61,294-h/2,39,h,8,accent,45+i*7);}}
        else if(kind===1){for(i=0;i<3;i++){rect(c,'Row '+i,280,195+i*38,478,29,9,accent,12);rect(c,'Indicator '+i,61,195+i*38,12,12,6,accent,100);rect(c,'Line '+i,155,195+i*38,145-i*20,5,2,muted,70);}}
        else{rect(c,'Progress track',280,218,470,18,9,muted,20);rect(c,'Progress',276,218,462,18,9,accent,100);text(c,'Status','All systems operational',40,276,22,muted);}
        return c;
    }
    function scene(mode,duration){var dur=bound(duration,3,12,6),light=mode==='light';var c=app.project.items.addComp('EPO | SaaS 3D '+(light?'Light':'Dark'),1920,1080,1,dur,30);
        c.bgColor=light?[.82,.86,.94]:[.035,.045,.075];
        var bg=c.layers.addSolid(c.bgColor,'Background',1920,1080,1,dur);bg.locked=true;
        var cam=c.layers.addCamera('EPO | Camera',[960,540]);var cp=tr(cam,'ADBE Position');var poi=tr(cam,'ADBE Point of Interest');var zoom=prop(prop(cam,'ADBE Camera Options Group'),'ADBE Camera Zoom');zoom.setValue(1750);
        poi.setValue([960,540,0]);keys(cp,0,[1000,545,-1920],dur-0.05,[910,505,-1700],70);
        var main=text(c,'Headline','Make every frame count.',100,145,68,light?[.08,.11,.18]:[.94,.96,1]);
        keys(tr(main,'ADBE Opacity'),0,0,.65,100,70);
        var sub=text(c,'Subtitle','EPO MOTION  /  PRODUCT STORIES',104,195,25,light?[.27,.32,.43]:[.53,.62,.80]);keys(tr(sub,'ADBE Opacity'),.15,0,.85,100,65);
        var xs=[470,960,1450],ys=[600,605,600],zs=[120,-130,145],rots=[-19,0,19];var i,l,t;
        for(i=0;i<3;i++){var cc=makeCard('EPO | Card '+(i+1),i,light,dur);l=c.layers.add(cc);l.name='3D Card '+(i+1);l.threeDLayer=true;l.motionBlur=true;l.outPoint=dur;t=.2+i*.19;
            tr(l,'ADBE Rotate Y').setValue(rots[i]);tr(l,'ADBE Rotate X').setValue(-7);
            keys(tr(l,'ADBE Position'),t,[xs[i],ys[i]+120,zs[i]+240],t+.95,[xs[i],ys[i],zs[i]],75);
            keys(tr(l,'ADBE Scale'),t,[75,75,75],t+.95,[100,100,100],75);
            keys(tr(l,'ADBE Opacity'),t,0,t+.65,100,65);
        }
        // Keep headline and subtitle as screen-space 2D overlays above the 3D group.
        main.moveToBeginning();sub.moveToBeginning();c.motionBlur=true;c.openInViewer();return 'Created a new editable 3D SaaS composition and 3 card precomps.';
    }
    function motion(mode,amp,freq){var c=comp(),ls=c.selectedLayers,a=bound(amp,0,500,25),f=bound(freq,.1,12,1),done=0,skip=0,i,p,expr;
        if(!ls.length)throw Error('Select one or more layers.');
        for(i=0;i<ls.length;i++){var l=ls[i];if(l.locked){skip++;continue;}try{
            p=tr(l,mode==='pulse'?'ADBE Scale':mode==='swing'?'ADBE Rotate Z':'ADBE Position');
            if(!p||!p.canSetExpression||p.expression!==''||(p.isSeparationLeader&&p.dimensionsSeparated)){skip++;continue;}
            var wave='Math.sin((time-inPoint)*'+f+'*Math.PI*2)*'+a;
            if(mode==='shake')expr='wiggle('+f+','+a+')';
            else if(mode==='pulse')expr='var d='+wave+'; value.length===3 ? [value[0]+d,value[1]+d,value[2]+d] : [value[0]+d,value[1]+d];';
            else if(mode==='swing')expr='value + '+wave+';';
            else expr='var d='+wave+'; value.length===3 ? [value[0],value[1]+d,value[2]] : [value[0],value[1]+d];';
            p.expression=expr;done++;
        }catch(e){skip++;}}
        return 'Applied: '+done+' | Skipped: '+skip+' (locked, unsupported, or existing expression).';
    }
    function easeSelection(inf){var c=comp(),ps=c.selectedProperties,done=0,skip=0,i,j,ks,p;for(i=0;i<ps.length;i++){p=ps[i];try{if(p.propertyType!==PropertyType.PROPERTY||!p.isTimeVarying)continue;ks=p.selectedKeys;for(j=0;j<ks.length;j++){try{ease(p,ks[j],inf);done++;}catch(e){skip++;}}}catch(e2){skip++;}}return 'Eased '+done+' selected keyframes; skipped '+skip+'.';}
    function nullTool(){var c=comp(),ls=c.selectedLayers,i,l,n,done=0;for(i=0;i<ls.length;i++){l=ls[i];if(l.locked||l.parent||!(l instanceof AVLayer))continue;n=c.layers.addNull(c.duration);n.name='EPO | '+l.name+' Control';n.threeDLayer=l.threeDLayer;tr(n,'ADBE Position').setValue(tr(l,'ADBE Position').value);n.inPoint=l.inPoint;n.outPoint=l.outPoint;n.moveBefore(l);l.parent=n;done++;}return 'Created '+done+' controls; locked, parented and non-AV layers skipped.';}
    function run(action,a,b){if(action==='ping')return 'Connected to After Effects '+app.version;app.beginUndoGroup('EPO Motion | '+action);try{
        if(!app.project)throw Error('Create or open a project.');
        if(action==='sceneDark'||action==='sceneLight')return scene(action==='sceneLight'?'light':'dark',a);
        if(action==='float'||action==='shake'||action==='pulse'||action==='swing')return motion(action,a,b);
        if(action==='ease')return easeSelection(bound(a,.1,100,70));
        if(action==='null')return nullTool();
        throw Error('Unknown action.');
    }catch(e){return 'Error: '+e.toString()+' — use Undo if partial changes occurred.';}finally{app.endUndoGroup();}}
    return {run:run};
}());
