% Samostatna kontrola modulu 09-synchronni. MATLAB R2024a, bez toolboxu.
% K. R. Padiyar, Power System Dynamics, 2. vyd., priklad 7.1, s. 235-236.
% M. Ghandhari, Stability of Power Systems (KTH), vztahy (3.69) a (3.77).
% Odpor statoru ani syceni nejsou do tohoto prikladu zahrnuty.
% Vystupni proud z generatoru bereme kladne. Vsechny uhly uvnitr v rad.
% Referencni hodnoty K1, Ks, Eq za Xq a P jsou publikovany.
% Maxima vypoctena nize nejsou vydavana za data z knihy ani za mereni.
% Jde o nezavisly kontrolni vypocet, ktery se nespousti pri sestaveni webu.
% Spusteni v MATLABu z korene projektu:
% run('versions/vyvoj/m_files/reference/synchronous/overeni_charakteristiky.m')
% Soubezny test weboveho modelu: node versions/vyvoj/m_files/Web/synchronous/test-stability.cjs
% Napeti site V je stale. Vt je predepsano pouze pred skokem v A a B.
% Vykony jsou v p.u. na S_N, k a ib v nasobcich buzeni bodu A.
Xd=1.6; Xq=1.55; Xdp=0.32; Xe=0.4; V=1; Vt=1;
Tdo=6; f=60; H=5; EfdA=1.3445481299357878;
machine=struct('Xd',Xd,'Xq',Xq,'Xdp',Xdp,'Xe',Xe,'V',V,'Tdo',Tdo, ...
    'ws',2*pi*f,'H',H,'EfdA',EfdA);
P=[0.5 1]; K1=[.9346 1.1060]; Ks=[.4554 .2924]; EbehindXq=[1.3279 2.0382];
% Kladne skoky prikonu a hodnota D jsou nase vyukove pokusy.
changes={ [.10 .14], .02 };
for n=1:2
    phi=asin(P(n)*Xe/(V*Vt));
    Ut=Vt*exp(1j*phi); I=(Ut-V)/(1j*Xe);
    Eq=Ut+1j*Xq*I;
    b=angle(Eq);
    Id=-imag(I*exp(-1j*b));
    Efd=real(Ut*exp(-1j*b))+Xd*Id;
    Ep=real(Ut*exp(-1j*b))+Xdp*Id;
    assert(abs(abs(Eq)-EbehindXq(n))<0.00005)
    ps=@(a) dqpower(a,V,Efd,Xd+Xe,Xq+Xe);
    pt=@(a) dqpower(a,V,Ep,Xdp+Xe,Xq+Xe);
    assert(max(abs([ps(b) pt(b)]-P(n)))<2e-14)
    kt=derivative(pt,b); ks=derivative(ps,b);
    assert(abs(kt-K1(n))<0.00005 && abs(ks-Ks(n))<0.00005)
    [as,ms]=fminbnd(@(a) -ps(a),0,pi,optimset('TolX',1e-13));
    [at,mt]=fminbnd(@(a) -pt(a),0,pi,optimset('TolX',1e-13));
    % Mez netlumeneho prvniho vykyvu pri stalem proudu z rovnosti ploch.
    margin=@(x) integral(ps,b,x)-ps(x)*(x-b);
    critical=ps(fzero(margin,[as pi]))-P(n);
    k=Efd/EfdA;
    if n==1, assert(abs(k-1)<1e-14), end
    fprintf('Padiyar %c: angle %.8f, E_q(Xq) %.8f, E_f %.10f, E_q'' %.10f, K1 %.9f, Ks %.9f\n',64+n,rad2deg(b),abs(Eq),Efd,Ep,kt,ks)
    fprintf('  static %.10f at %.6f deg, transient %.10f at %.6f deg, ratio %.10f\n',-ms,rad2deg(as),-mt,rad2deg(at),mt/ms)
    fprintf('  k %.14f, critical step (fixed current, D=0) %.12f\n',k,critical)
    for dp=changes{n}
        assert(P(n)+dp < -ms)
        assert((dp>critical)==(n==1 && dp==.14))
        for D=[0 20]
            for induction=[false true]
                checkSwing(machine,b,k,P(n)+dp,D,induction,dp>critical);
            end
        end
    end
end

function checkSwing(m,b,k,p2,D,induction,overCritical)
    % x = [beta; d beta/dt v rad/s; ib]. Cas nula zde odpovida skoku,
    % ve vypisu se pripocte 1 s jako v aplikaci. Konec po prokluzu o 2 pi.
    g=@(~,x) rhsCurrent(x,m,k,p2,D,induction);
    opt=odeset('RelTol',1e-12,'AbsTol',1e-13,'MaxStep',.004, ...
        'Events',@(~,x) slipEvent(x,b));
    % Promenny proud sledujeme az do 120 s vcetne prvni sekundy pred skokem.
    stopTime=11;
    if induction, stopTime=119; end
    sol=ode113(g,[0 stopTime],[b;0;k],opt);
    [power,ut,ia]=terminal(sol.y,m);
    assert(abs(abs(ut(1))-1)<1e-13)
    assert(max(abs(ut-m.V-1j*m.Xe*ia))<1e-12)
    assert(max(abs(power-real(ut.*conj(ia))))<1e-12)
    assert(max(abs(power-real(m.V*conj(ia))))<1e-12)
    if ~induction, assert(all(sol.y(3,:)==k)), end
    j=find(sol.y(2,2:end)<=0,1);
    % U techto tri predvoleb proklouzne jen A +0.14 bez klece pri stalem ib.
    expectSlip=overCritical && ~induction && D==0;
    assert((sol.x(end)<stopTime)==expectSlip && isempty(j)==expectSlip)
    if expectSlip
        assert(abs(sol.y(1,end)-b-2*pi)<1e-9)
        fprintf('  P2 %.2f D %2d induction %d slip t %.10f\n',p2,D,induction,1+sol.x(end))
        return
    end
    tturn=fzero(@(t) deval(sol,t,2),sol.x(j:j+1));
    turn=deval(sol,tturn);
    [pe,ut]=terminal(turn,m);
    assert(turn(1)>b && pe>p2 && abs(turn(2))<1e-9)
    assert((turn(3)>k)==induction)
    powerAt=@(t) terminal(deval(sol,t),m);
    [tpeak,negp]=fminbnd(@(t) -powerAt(t),0,tturn,optimset('TolX',1e-12));
    % V pripade maxima na kraji intervalu se fminbnd jen priblizi zleva.
    if -negp-pe<=32*eps(max(1,abs(pe))), tpeak=tturn; negp=-pe; end
    assert(max(power)<=-negp+1e-8)
    % Nezavisla kvadratura po prvni dopredne draze. Ucinek buzeni je v Pe.
    tcross=fzero(@(t) powerAt(t)-p2,[0 tturn]);
    rate=@(t) deval(sol,t,2);
    work=@(t) (p2-powerAt(t)).*rate(t);
    s1=integral(work,0,tcross);
    s2=-integral(work,tcross,tturn);
    sd=D/m.ws*integral(@(t) rate(t).^2,0,tturn);
    assert(s1>0 && s2>0 && abs(s1-s2-sd)<1e-9)
    fprintf('  P2 %.2f D %2d induction %d turn t %.10f beta %.10f ib %.10f Pe %.10f Ut %.10f maxPe %.10f tP %.10f\n', ...
        p2,D,induction,1+tturn,rad2deg(turn(1)),turn(3),pe,abs(ut),-negp,1+tpeak)
    fprintf('    S1 %.10f S2 %.10f SD %.10f\n',s1,s2,sd)
    if induction, checkReturn(sol,m,b,k,p2,tturn), end
end

function checkReturn(sol,m,b,k,p2,tturn)
    % Porovnani charakteristik pri zadanem a skutecnem proudu. Overeni
    % v kazdem kroku resice i ve zvolenych casech proti vykonu na svorkach.
    xd=m.Xd+m.Xe; xq=m.Xq+m.Xe;
    A=m.EfdA*m.V/xd;
    curve=@(ib,a) A*ib.*sin(a) + .5*m.V^2*(1/xq-1/xd)*sin(2*a);
    beq=fzero(@(a) curve(k,a)-p2,[b pi/2]);
    ts=[1+tturn 12 39 47 59 120];
    q=deval(sol,ts-1);
    allStates=[sol.y q];
    beta=allStates(1,:); ib=allStates(3,:);
    err=max(abs(curve(ib,beta)-terminal(allStates,m)));
    assert(err<1e-12)
    % Reluktancni clen se odecte, maximalni rozdil cele dvojice krivek
    % proto nastava pri 90 stupnich. Pri kyvani nemusi klesat monotonne.
    gap=A*abs(q(3,:)-k);
    assert(max(abs(gap-abs(curve(q(3,:),pi/2)-curve(k,pi/2))))<1e-12)
    [pe,ut]=terminal(q,m);
    v=q(2,:)/m.ws;
    assert(gap(end)<1e-6 && gap(end)<gap(1)*1e-4)
    assert(abs(q(1,end)-beq)<4e-6 && abs(v(end))<1e-9 && abs(pe(end)-p2)<1e-7)
    fprintf('    equilibrium beta %.10f deg, max |P(ib,beta)-Pe| %.3g\n',rad2deg(beq),err)
    fprintf('    t_web        beta_deg        v             ib-k             Pe          |Ut|          maxCurveGap\n')
    fprintf('    %9.6f %14.9f %13.6g %15.9g %13.10f %13.10f %13.6g\n', ...
        [ts;rad2deg(q(1,:));v;q(3,:)-k;pe;abs(ut);gap])
end

function p=dqpower(beta,U,E,XdPath,XqPath)
    ud=U*sin(beta); uq=U*cos(beta);
    id=(E-uq)./XdPath; iq=ud./XqPath;
    p=ud.*id+uq.*iq;
end
function [p,ut,ia]=terminal(x,m)
    beta=x(1,:); ef=m.EfdA*x(3,:);
    id=(ef-m.V*cos(beta))/(m.Xd+m.Xe);
    iq=m.V*sin(beta)/(m.Xq+m.Xe);
    ud=m.Xq*iq; uq=ef-m.Xd*id;
    p=ud.*id+uq.*iq;
    if nargout>1
        ut=(uq-1j*ud).*exp(1j*beta);
        ia=(iq-1j*id).*exp(1j*beta);
    end
end
function y=rhsCurrent(x,m,k,p2,D,induction)
    db=x(2);
    acc=m.ws*(p2-terminal(x,m)-D*db/m.ws)/(2*m.H);
    dib=0;
    if induction
        % Derivace E'q = EfdA*ib - (Xd-Xdp)*id a Tdo*dE'q/dt = EfdA*(k-ib).
        dib=((m.Xd+m.Xe)*(k-x(3))/m.Tdo ...
            +(m.Xd-m.Xdp)*m.V*sin(x(1))*db/m.EfdA)/(m.Xdp+m.Xe);
    end
    y=[db;acc;dib];
end
function [value,stop,direction]=slipEvent(x,b)
    value=x(1)-b-2*pi; stop=1; direction=1;
end
function d=derivative(fun,x)
    h=1e-4;
    d=(fun(x-2*h)-8*fun(x-h)+8*fun(x+h)-fun(x+2*h))/(12*h);
end
