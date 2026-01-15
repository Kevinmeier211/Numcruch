import React, { useState, useEffect, useCallback } from 'react';
import { GameNumber, Operator, Difficulty } from './types';
import { Button } from './components/Button';
import {
  ArrowPathIcon,
  ClockIcon
} from '@heroicons/react/24/solid';

const DIFFICULTY_SETTINGS = {
  easy: { maxNum: 10, maxTarget: 20, time: 60 },
  medium: { maxNum: 20, maxTarget: 40, time: 60 },
  hard: { maxNum: 40, maxTarget: 100, time: 60 },
};

export default function App() {
  const [target, setTarget] = useState<number>(0);
  const [numbers, setNumbers] = useState<GameNumber[]>([]);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [message, setMessage] = useState<string>('');

  // Difficulty & Timer State
  const [difficulty, setDifficulty] = useState<Difficulty>('medium');
  const [timeLeft, setTimeLeft] = useState<number>(60);

  // Interaction State
  const [selectedNumberId, setSelectedNumberId] = useState<string | null>(null);
  const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);

  const generateGame = useCallback(() => {
    const settings = DIFFICULTY_SETTINGS[difficulty];

    // Generate numbers based on difficulty
    const newNumbers: GameNumber[] = Array.from({ length: 4 }).map((_, i) => ({
      id: `num-${i}-${Date.now()}`,
      value: Math.floor(Math.random() * (settings.maxNum - 1)) + 1,
      isUsed: false
    }));

    // Generate target based on difficulty (ensure it's reachable/reasonable)
    const newTarget = Math.floor(Math.random() * (settings.maxTarget - 5)) + 5;

    setTarget(newTarget);
    setNumbers(newNumbers);
    setSelectedNumberId(null);
    setSelectedOperator(null);
    setGameState('playing');
    setTimeLeft(settings.time);
    setMessage('');
  }, [difficulty]);

  // Restart game when difficulty changes (or on mount)
  useEffect(() => {
    generateGame();
  }, [generateGame]);

  // Timer Logic
  useEffect(() => {
    if (gameState !== 'playing') return;

    if (timeLeft <= 0) {
      setGameState('lost');
      setMessage("Time's Up!");
      return;
    }

    const timer = setInterval(() => {
      setTimeLeft(prev => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // Win Condition Check
  useEffect(() => {
    const availableNumbers = numbers.filter(n => !n.isUsed);
    if (availableNumbers.length === 1) {
      if (Math.abs(availableNumbers[0].value - target) < 0.001) {
        setGameState('won');
        setMessage("Correct! Well done.");
      } else {
        setMessage(`Result is ${availableNumbers[0].value}, but target is ${target}. Try again.`);
      }
    }
  }, [numbers, target]);

  const handleNumberClick = (id: string) => {
    if (gameState !== 'playing') return;

    // Deselect if clicking same number
    if (selectedNumberId === id) {
      setSelectedNumberId(null);
      setSelectedOperator(null);
      return;
    }

    // Select first number
    if (!selectedNumberId) {
      setSelectedNumberId(id);
      return;
    }

    // Change first number selection if no operator yet
    if (selectedNumberId && !selectedOperator) {
      setSelectedNumberId(id);
      return;
    }

    // Perform Calculation
    if (selectedNumberId && selectedOperator) {
      const num1 = numbers.find(n => n.id === selectedNumberId);
      const num2 = numbers.find(n => n.id === id);

      if (!num1 || !num2) return;

      let result = 0;
      switch (selectedOperator) {
        case '+': result = num1.value + num2.value; break;
        case '-': result = num1.value - num2.value; break;
        case '*': result = num1.value * num2.value; break;
        case '/':
          if (num2.value === 0) {
            setMessage("Cannot divide by zero!");
            return;
          }
          result = num1.value / num2.value;
          if (!Number.isInteger(result)) {
            result = Number(result.toFixed(2));
          }
          break;
        default: return;
      }

      const newNumber: GameNumber = {
        id: `calc-${Date.now()}`,
        value: result,
        isUsed: false
      };

      const remainingNumbers = numbers.map(n => {
        if (n.id === num1.id || n.id === num2.id) return { ...n, isUsed: true };
        return n;
      });

      setNumbers([...remainingNumbers, newNumber]);
      setSelectedNumberId(null);
      setSelectedOperator(null);
import React, { useState, useEffect, useCallback } from 'react';
      import { GameNumber, Operator, Difficulty } from './types';
      import { Button } from './components/Button';
      import {
          ArrowPathIcon,
          LightBulbIcon
      } from '@heroicons/react/24/solid';
      
      const DIFFICULTY_SETTINGS = {
          easy: { maxNum: 10, maxTarget: 20 },
          medium: { maxNum: 20, maxTarget: 40 },
          hard: { maxNum: 40, maxTarget: 100 },
      };
      
      export default function App() {
          const [target, setTarget] = useState<number>(0);
          const [numbers, setNumbers] = useState<GameNumber[]>([]);
          const [gameState, setGameState] = useState<'playing' | 'won'>('playing');
          const [message, setMessage] = useState<string>('');
          const [showSolution, setShowSolution] = useState<boolean>(false);
          const [solution, setSolution] = useState<string>('');
        
          // Difficulty State
          const [difficulty, setDifficulty] = useState<Difficulty>('medium');
        
          // Interaction State
          const [selectedNumberId, setSelectedNumberId] = useState<string | null>(null);
          const [selectedOperator, setSelectedOperator] = useState<Operator | null>(null);
        
          const findSolution = (nums: number[], target: number): string => {
                // Simple solution finder - tries basic combinations
                // This is a simplified version; a full solver would be more complex
            
                for (let i = 0; i < nums.length; i++) {
                        for (let j = 0; j < nums.length; j++) {
                                  if (i === j) continue;
                          
                                  // Try addition
                                  if (nums[i] + nums[j] === target) {
                                              return `${nums[i]} + ${nums[j]} = ${target}`;
                                  }
                          
                                  // Try subtraction
                                  if (nums[i] - nums[j] === target) {
                                              return `${nums[i]} - ${nums[j]} = ${target}`;
                                  }
                          
                                  // Try multiplication
                                  if (nums[i] * nums[j] === target) {
                                              return `${nums[i]} × ${nums[j]} = ${target}`;
                                  }
                          
                                  // Try division
                                  if (nums[j] !== 0 && nums[i] / nums[j] === target) {
                                              return `${nums[i]} ÷ ${nums[j]} = ${target}`;
                                  }
                          
                                  // Try three number combinations
                                  for (let k = 0; k < nums.length; k++) {
                                              if (k === i || k === j) continue;
                                    
                                              if (nums[i] + nums[j] + nums[k] === target) {
                                                            return `${nums[i]} + ${nums[j]} + ${nums[k]} = ${target}`;
                                              }
                                    
                                              if ((nums[i] + nums[j]) * nums[k] === target) {
                                                            return `(${nums[i]} + ${nums[j]}) × ${nums[k]} = ${target}`;
                                              }
                                    
                                              if ((nums[i] - nums[j]) * nums[k] === target) {
                                                            return `(${nums[i]} - ${nums[j]}) × ${nums[k]} = ${target}`;
                                              }
                                  }
                        }
                }
            
                return "Solution requires complex operations";
          };
        
          const generateGame = useCallback(() => {
                const settings = DIFFICULTY_SETTINGS[difficulty];
            
                // Generate numbers based on difficulty
                const newNumbers: GameNumber[] = Array.from({ length: 4 }).map((_, i) => ({
                        id: `num-${i}-${Date.now()}`,
                        value: Math.floor(Math.random() * (settings.maxNum - 1)) + 1,
                        isUsed: false
                }));
            
                // Generate target based on difficulty (ensure it's reachable/reasonable)
                const newTarget = Math.floor(Math.random() * (settings.maxTarget - 5)) + 5;
            
                setTarget(newTarget);
                setNumbers(newNumbers);
                setSelectedNumberId(null);
                setSelectedOperator(null);
                setGameState('playing');
                setMessage('');
                setShowSolution(false);
            
                // Calculate a solution
                const numValues = newNumbers.map(n => n.value);
                setSolution(findSolution(numValues, newTarget));
          }, [difficulty]);
        
          // Restart game when difficulty changes (or on mount)
          useEffect(() => {
                generateGame();
          }, [generateGame]);
        
          // Win Condition Check
          useEffect(() => {
                const availableNumbers = numbers.filter(n => !n.isUsed);
                if (availableNumbers.length === 1) {
                        if (Math.abs(availableNumbers[0].value - target) < 0.001) {
                                  setGameState('won');
                                  setMessage("Correct! Well done.");
                        } else {
                                  setMessage(`Result is ${availableNumbers[0].value}, but target is ${target}. Try again.`);
                        }
                }
          }, [numbers, target]);
        
          const handleNumberClick = (id: string) => {
                if (gameState !== 'playing') return;
            
                // Deselect if clicking same number
                if (selectedNumberId === id) {
                        setSelectedNumberId(null);
                        setSelectedOperator(null);
                        return;
                }
            
                // Select first number
                if (!selectedNumberId) {
                        setSelectedNumberId(id);
                        return;
                }
            
                // Change first number selection if no operator yet
                if (selectedNumberId && !selectedOperator) {
                        setSelectedNumberId(id);
                        return;
                }
            
                // Perform Calculation
                if (selectedNumberId && selectedOperator) {
                        const num1 = numbers.find(n => n.id === selectedNumberId);
                        const num2 = numbers.find(n => n.id === id);
                        if (!num1 || !num2) return;
                  
                        let result = 0;
                        switch (selectedOperator) {
                          case '+':
                                      result = num1.value + num2.value;
                                      break;
                          case '-':
                                      result = num1.value - num2.value;
                                      break;
                          case '*':
                                      result = num1.value * num2.value;
                                      break;
                          case '/':
                                      if (num2.value === 0) {
                                                    setMessage("Cannot divide by zero!");
                                                    return;
                                      }
                                      result = num1.value / num2.value;
                                      if (!Number.isInteger(result)) {
                                                    result = Number(result.toFixed(2));
                                      }
                                      break;
                          default:
                                      return;
                        }
                  
                        const newNumber: GameNumber = {
                                  id: `calc-${Date.now()}`,
                                  value: result,
                                  isUsed: false
                        };
                  
                        const remainingNumbers = numbers.map(n => {
                                  if (n.id === num1.id || n.id === num2.id) return { ...n, isUsed: true };
                                  return n;
                        });
                  
                        setNumbers([...remainingNumbers, newNumber]);
                        setSelectedNumberId(null);
                        setSelectedOperator(null);
                        setMessage('');
                }
          };
        
          const handleOperatorClick = (op: Operator) => {
                if (gameState !== 'playing') return;
                if (['(', ')'].includes(op)) return;
            
                if (!selectedNumberId) {
                        setMessage("Select a number first!");
                        return;
                }
            
                setSelectedOperaitmopro(rotp )R;e
                  a c t ,  s{e tuMseesSstaagtee(,' 'u)s;e
                    E f f}e;c
                    t
                      ,   ucsoenCsatl lvbiascikb l}e Nfurmobme r'sr e=a cntu'm;b
            eirmsp.ofritl t{e rG(anm e=N>u m!bne.ri,s UOspeedr)a;t
              o
                r ,  rDeitfufrinc u(l
                                    t y   }  <fdriovm  c'l.a/stsyNpaemse'=;"
                                               miimnp-ohr-ts c{r eBeunt tfolne x}  fflreoxm- c'o.l/ ciotmepmosn-ecnetnst/eBru tjtuosnt'i;f
                                               yi-mcpeonrtte r{ 
                                               p - 4A rbrgo-w[P#a0tfh1I7c2oan], 
                                               t e xLti-gshltaBtuel-b1I0c0o nf
                                               o}n tf-rsoamn s' @sheelreocitcioonns:/brge-aicntd/i2g4o/-s5o0l0i/d3'0;"
                                               >
                                    
                                    c o n s t   D{I/F*F IHCeUaLdTeYr_ S*E/T}T
                                    I N G S   =  <{h
                                      e a deears yc:l a{s smNaaxmNeu=m":m b1-08,  tmeaxxtT-acregnette:r  2s0p a}c,e
                                                   - y -m2e"d>i
                                    u m :   {   m a x<Nhu1m :c l2a0s,s NmaamxeT=a"rtgeextt:- 44x0l  }m,d
                                    : t ehxatr-d5:x l{  fmoanxtN-ubml:a c4k0 ,b gm-agxrTaadrigeentt:- t1o0-0r  }f,r
                                    o}m;-
                                    i
                                    nedxipgoor-t4 0d0e ftaou-ltte aflu-n4c0t0i obng -Acplpi(p)- t{e
                                      x t  ctoenxstt- t[rtaanrsgpeatr,e nste ttTraarcgkeitn]g -=t iugshetS"t>a
                                    t e < n u m b e r > (N0u)m;C
                                    r u nccohn
                                    s t   [ n u m b e<r/sh,1 >s
                                    e
                                    t N u m b e r s ]{ /=*  uDsiefSftiactuel<tGya mSeeNluemcbteorr[ ]*>/(}[
                                    ] ) ; 
                                         c o n<sdti v[ gcalmaesSstNaatmee,= "sfelteGxa mjeuSsttaitfey]- c=e nutseerS"t>a
                                    t e < ' p l a y i n g<'d i|v  'cwloans's>N(a'mpel=a"yfilnegx' )b;g
                                    - s lcaotnes-t8 0[0m ersosuangdee,d -slegt Mpe-s1s abgoer]d e=r  ubsoerSdteart-es<lsattrei-n7g0>0("'>'
                                    ) ; 
                                         c o n s t   [ s{h(o[w'Seoalsuyt'i,o n',m esdeituSmh'o,w S'ohlaurtdi'o]n ]a s=  DuisfefSitcautlet<yb[o]o)l.emaanp>((lfeavlesle )=;>
                                      ( 
                                    c o n s t   [ s o l u t i o n<,b ustettoSno
                                    l u t i o n ]   =   u s e S t a tkee<ys=t{rlienvge>l(}'
                                    ' ) ; 
                                     
                                         / /   D i f f i c uolntCyl iSctka=t{e(
                                        )   =c>o nssett D[idfiffifciuclutlyt(yl,e vseelt)D}i
                                    f f i c u l t y ]   =   u s e S tcaltaes<sDNiafmfei=c{u`lptxy->3( 'pmye-d1i urmo'u)n;d
                                    e
                                    d - m/d/  tIenxtte-rxasc tfioonnt -Sbtoaltde 
                                    u p pceorncsats e[ sterlaeccktiendgN-uwmibdeerrI dt,r asnestiSteiloenc-taeldlN udmubreartIido]n -=3 0u0s e$S{t
                                    a t e < s t r i n g   |   n u l l > (dniuflfli)c;u
                                    l t yc o=n=s=t  l[esveelle
                                    c t e d O p e r a t o r ,   s e t S e l e?c t'ebdgO-pienrdaitgoor-]5 0=0  utseexStt-awthei<tOep esrhaatdoorw -|l gn'u
                                    l l > ( n u l l ) ; 
                                     
                                          c o n s t   f:i n'dtSeoxltu-tsiloant e=- 4(0n0u mhso:v enru:mtbeexrt[-]s,l attaer-g2e0t0:  hnouvmebre:rb)g:- ssltartien-g7 0=0>/ 5{0
                                          ' 
                                                / /   S i m p l e   s o l u}t`i}o
                                    n   f i n d e r   -   t r i e>s
                                      b a s i c   c o m b i n a t i o{nlse
                                        v e l } 
                                    / /   T h i s   i s   a   s i<m/pbluitftioend> 
                                    v e r s i o n ;   a   f u)l)l} 
                                    s o l v e r   w o u l<d/ dbiev >m
                                    o r e   c o m p l<e/xd
                                    i
                                    v > 
                                        f o r   (<l/ehte aid e=r >0
                                    ;
                                      i   <   n u{m/s*. lMeanignt hG;a mie+ +C)a r{d
                                          * / } 
                                            f o r   (<ldeitv  jc l=a s0s;N ajm e<= "nwu-mfsu.llle nmgatxh-;w -jl+g+ )b g{-
                                              s l a t e - 8 0 0i/f5 0( ib a=c=k=d rjo)p -cbolnutri-nxule ;b
                                            o
                                            r d e r   b o r d/e/r -Tsrlya taed-d7i0t0i/o5n0
                                              r o u n d e d -i3fx l( npu-m6s [sih]a d+o wn-u2mxsl[ jr]e l=a=t=i vtea rogveetr)f l{o
                                                w - h i d d e n " > 
                                            r e t u r n   ` ${{/n*u mTso[pi ]C}o n+t r$o{lnsu m*s/[}j
                                            ] }   =   $ { t a<rdgievt }c`l;a
                                            s s N a m e = " f}l
                                            e
                                            x   j u s t i f y/-/b eTtrwye esnu bittreamcst-icoenn
                                            t e r   m b - 6 "i>f
                                              ( n u m s [ i ]   -< Bnuutmtso[nj
                                            ]   = = =   t a r g e t )v a{r
                                              i a n t = " g h o s tr"e
                                            t u r n   ` $ { n u m s [oin]C}l i-c k$={{nguemnse[rja]t}e G=a m$e{}t
                                            a r g e t } ` ; 
                                                    c l a s s}N
                                            a
                                            m e = " f l e x  /i/t eTmrsy- cmeunltteirp lgiacpa-t2i otne
                                            x t - x s   u p piefr c(ansuem st[ria]c k*i nngu-mwsi[dje]r  =f=o=n tt-abrogledt )t e{x
                                              t - s l a t e - 5 0 0r ehtouvrenr :`t$e{xntu-mwsh[iit]e}" 
                                            ×  $ { n u m s [ j ] }> 
                                            =   $ { t a r g e t } ` ;<
                                        A r r o w P a t h}I
                                            c
                                            o n   c l a s s N/a/m eT=r"yw -d4i vhi-s4i"o n/
                                            > 
                                                          i f   ( n uRmess[ejt]
                                              ! = =   0   & &   n<u/mBsu[tit]o n/> 
                                            n
                                            u m s [ j ]   = = =  <tdairvg ectl)a s{s
                                              N a m e = " t e x t -rceetnutrenr  `r$e{lnautmisv[ei"]>}
                                              ÷   $ { n u m s [ j ] }< s=p a$n{ tcalragsestN}a`m;e
                                            = " t e x t - s l}a
                                            t
                                            e - 5 0 0   t e x/t/- xTsr yf otnhtr-ebeo lndu mubpepre rccoamsbei ntartaicoknisn
                                            g - w i d e s t "f>oTra r(gleett< /ks p=a n0>;
                                              k   <   n u m s . l e n<gdtihv;  ckl+a+s)s N{a
                                                m e = " t e x t - 5 xilf  f(okn t=-=m=o nio  |f|o nkt -=b=o=l dj )t ecxotn-twihniutee; 
                                            d
                                            r o p - s h a d o w -i[f0 _(0n_u1m5sp[xi_]r g+b an(u9m9s,[1j0]2 ,+2 4n1u,m0s.[5k)]] "=>=
                                            =   t a r g e t )   { 
                                              { t a r g e t } 
                                              r e t u r n   ` $ { n u<m/sd[iiv]>}
                                              +   $ { n u m s [ j<]/}d i+v >$
                                                {
                                                  n u m s [ k ] }   =  <$B{uttatrogne
                                                                           t } ` ; 
                                                              v a r}i
                                              a
                                              n t = " g h o s t " 
                                              i f   ( ( n u m s [ i ]  o+n Cnluimcsk[=j{]())  *= >n usmest[Skh]o w=S=o=l uttairogne(t!)s h{o
                                                w S o l u t i o n ) } 
                                                r e t u r n   ` ( $ { nculmass[siN]a}m e+= "$f{lneuxm si[tje]m}s)- c× e$n{tneurm sg[akp]-}2  =t e$x{tt-axrsg eutp}p`e;r
                                              c a s e   t r a c k i}n
                                              g
                                              - w i d e r   f o n ti-fb o(l(dn utmesx[ti-]s l-a tneu-m5s0[0j ]h)o v*e rn:utmesx[tk-]y e=l=l=o wt-a4r0g0e"t
                                              )   { 
                                                              > 
                                                      r e t u r n   ` (<$L{inguhmtsB[uil]b}I c-o n$ {cnluamsss[Nja]m}e)= "×w -$4{ nhu-m4s"[ k/]>}
                                                =   $ { t a r g e t } `H;i
                                              n t 
                                                } 
                                                < / B u t t o n}>
                                                
                                                  } 
                                                  < / d i}v
                                                  >
                                                  
                                                   
                                                        r e t u r n{ /"*S oSloultuitoino nr eDqiusiprleasy  c*o/m}p
                                                  l e x   o p e r a{tsihoonwsS"o;l
                                                  u t i}o;n
                                                   
                                                  & &  c(o
                                                  n s t   g e n e r a t<edGiavm ec l=a sussNeaCmael=l"bmabc-k4( (p)- 3= >b g{-
                                                                         y e l l ocwo-n5s0t0 /s1e0t tbionrgdse r=  bDoIrFdFeIrC-UyLeTlYl_oSwE-T5T0I0N/G3S0[ driofufnidceudl-tlyg]";>
                                                  
                                                  
                                                           / /   G e n e r<apt ec lnausmsbNearmse =b"atseexdt -oyne ldliofwf-i4c0u0l ttye
                                                                            x t - s mc ofnosntt -nmeownNou mtbeexrts-:c eGnatmeerN"u>m
                                                           b e r [ ]   =   A r r a y . f💡r o{ms(o{l ulteinognt}h
                                                           :   4   } ) . m a p ( ( _<,/ pi>)
                                                             = >   ( { 
                                                                       < / diidv:> 
                                                                       ` n u m - $ { i })-}$
                                                                         {
                                                                           D a t e . n o w ({)/}*` ,W
                                                                       o r k i n g  vAarleuae :* /M}a
                                                                       t h . f l o o r (<Mdaitvh .crlaansdsoNma(m)e =*" h(-s1e6t tmibn-g4s .fmlaexxN uimt e-m s1-)c)e n+t e1r, 
                                                                       j u s t i f yi-scUesnetde:r  fgaalps-e4
                                                                         t e x t}-)2)x;l
                                                                        
                                                                       f o n t -/m/o nGoe nteerxatt-es ltaatreg-e3t0 0b"a>s
                                                                       e d   o n   d i f f i{csuellteyc t(eednNsuumrbee riItd' s?  r(e
                                                                       a c h a b l e / r e a s o<n>a
                                                                       b l e ) 
                                                                                c o n s t  <nsepwaTna rcgleats s=N aMmaet=h".tfelxoto-rw(hMiatteh .froanntd-obmo(l)d "*> {(nsuemtbteirnsg.sf.imnadx(Tna r=g>e tn .-i d5 )=)= =+  s5e;l
                                                                       e
                                                                       c t e d NsuemtbTearrIgde)t?(.nveawlTuaer}g<e/ts)p;a
                                                                       n > 
                                                                           s e t N u m b e r s ( n e{wsNeulmebcetresd)O;p
                                                                       e r a t osre t&S&e l<escptaend NculmabsesrNIadm(en=u"ltle)x;t
                                                                       - t e a ls-e4t0S0e"l>e{csteeldeOcpteerdaOtpoerr(antuolrl})<;/
                                                                       s p a n >s}e
                                                                       t G a m e S t a t e ( ' p l a{ysienlge'c)t;e
                                                                       d O p e rsaettoMre s&s&a g<es(p'a'n) ;c
                                                                       l a s s NsaemteS=h"otweSxotl-ustliaotne(-f6a0l0s ea)n;i
                                                                       m
                                                                       a t e - p/u/l sCea"l>c?u<l/astpea na> }s
                                                                       o l u t i o n 
                                                                                c<o/n>s
                                                                       t   n u m V a l u e s)  =:  n(e
                                                                       w N u m b e r s . m a p (<ns p=a>n  nc.lvaaslsuNea)m;e
                                                                       = " t e xste-tsSloaltuet-i6o0n0( ftienxdtS-oslmu tfioonnt(-nsuamnVsa"l>uSeesl,e cnte waT anrugmebte)r) ;t
                                                                       o   s}t,a r[td.i.f.f<i/csuplatny>]
                                                                       ) ; 
                                                                        
                                                                            / /   R e)s}t
                                                                       a r t   g a m e  <w/hdeinv >d
                                                                       i
                                                                       f f i c u l t y  {c/h*a nGgaemse  (Nourm boenr sm o*u/n}t
                                                                       ) 
                                                                            u s e E f<fdeicvt (c(l)a s=s>N a{m
                                                                              e = " g rgiedn egrraitde-Gcaomles(-)4; 
                                                                       g a p}-,3  [mgbe-n8e"r>a
                                                                       t e G a m e ] ) ; 
                                                                        
                                                                         { v i/s/i bWlienN uCmobnedrist.imoanp (C(hneucmk)
                                                                         = >u s(e
                                                                       E f f e c t ( ( )   = >  <{b
                                                                         u t t o nc
                                                                                                  o n s t   a v a i l a b l e Nkuemyb=e{rnsu m=. indu}m
                                                                       b e r s . f i l t e r ( n   =o>n C!lni.ciks=U{s(e)d )=;>
                                                                         h a n dilfe N(uamvbaeirlCalbilcekN(unmubme.risd.)l}e
                                                                       n g t h   = = =   1 )   { 
                                                                           d i s a b liefd =({Mgaatmhe.Satbast(ea v!a=i=l a'bplleaNyuimnbge'r}s
                                                                       [ 0 ] . v a l u e   -   t a rcgleats)s N<a m0e.=0{0`1
                                                                       )   { 
                                                                                        s e t G aamsepSetcatt-es(q'uwaorne' )r;o
                                                                                        u n d e d - 2 x ls etteMxets-s2axgle (m"dC:otrerxetc-t3!x lW efloln td-obnoel.d" )f;o
                                                                                        n t - m o n o}
                                                                                          e l s e   { 
                                                                                                           stertaMnessistaigoen(-`aRlels udlutr aitsi o$n{-a3v0a0i lfalbelxe Niutmebmesr-sc[e0n]t.evra ljuues}t,i fbyu-tc etnatregre tr eilsa t$i{vtea rggreotu}p.
                                                                         T r y   a g a i n . ` ) ; 
                                                                           $ { s e l}e
                                                                       c t e d N}u
                                                                       m b e}r,I d[ n=u=m=b enrusm,. itda
                                                                       r g e t ] ) ; 
                                                                        
                                                                            c o n s t   h a?n d'lbegN-uimnbdeirgCol-i5c0k0  =t e(xitd-:w hsittrei nrgi)n g=->4  {r
                                                                              i n g - iinfd i(ggoa-m5e0S0t/a3t0e  s!c=a=l e'-p1l0a5y izn-g1'0)' 
                                                                       r e t u r n ; 
                                                                        
                                                                                / /   D e s:e l'ebcgt- silfa tcel-i7c0k0i ntge xsta-msel antuem-b2e0r0
                                                                         h o v eirf: b(gs-eslleacttee-d6N0u0m bbeorrIdde r=-=b=- 4i db)o r{d
                                                                           e r - s l a tsee-t9S0e0l eacctteidvNeu:mbboerrdIedr(-nbu-l0l )a;c
                                                                       t i v e : t rsaentsSlealteec-tye-d[O4ppexr]a't}o
                                                                       r ( n u l l ) ; 
                                                                                   `r}e
                                                                       t u r n ; 
                                                                         } 
                                                                        
                                                                       > 
                                                                             / /   S e l e c t   f i{rnsutm .nvuamlbueer}
                                                                       
                                                                               i f   ( ! s e l e<c/tbeudtNtuomnb>e
                                                                       r I d )   { 
                                                                                 ) ) }s
                                                                       e t S e l e c t e<d/Nduimvb>e
                                                                       r
                                                                       I d ( i d ) ; 
                                                                         { / *   M ersestaugren ;/
                                                                             S t a t}u
                                                                       s
                                                                         * / } 
                                                                       / /   C h a n g e< dfiivr sctl ansusmNbaemre =s"ehl-e6c tmibo-n4  itfe xnto- coepnetreart"o>r
                                                                         y e t 
                                                                                i f{ m(esseslaegcet e&d&N u(m
                                                                                                            b e r I d   & &   ! s e l<escptaend OcplearsastNoarm)e ={{
                                                                         ` t e x t - ssme tfSoenlte-cbtoelddN u$m{bgearmIedS(tiadt)e; 
                                                                         = = =   ' w orne't u?r n';t
                                                                         e x t - t}e
                                                                         a
                                                                         l - 4 0 0/'/  :P e'rtfeoxrtm- rCoaslec-u4l0a0t iaonni
                                                                         m a t e -ipfu l(ssee'l}e`c}t>e
                                                                       d N u m b e r I d   & &   s e{lmeecstseadgOep}e
                                                                       r a t o r )   { 
                                                                                 < / scpoanns>t
                                                                                   n u m 1   =   n u m)b}e
                                                                                 r s . f i n d ( n< /=d>i vn>.
                                                                                 i
                                                                                 d   = = =   s e l{e/c*t eOdpNeurmabteorrI dP)a;d
                                                                                   * / } 
                                                                                     c o n s t   n<udmi2v  =c lnausmsbNearmse.=f"ignrdi(dn  g=r>i dn-.ciodl s=-=4=  giadp)-;2
                                                                                   m b - 6 " >i
                                                                                 f   ( ! n u m 1   | |{ [!'n+u'm,2 )' -r'e,t u'r*n';,
                                                                                  
                                                                                 ' / ' ] . m alpe(t( orpe)s u=l>t  (=
                                                                                   0 ; 
                                                                                              s w i<tbcuht t(osne
                                                                                 l e c t e d O p e r a t o r )k e{y
                                                                                   = { o p } 
                                                                                         c a s e   ' + ' : 
                                                                                     o n C l i c k = {r(e)s u=l>t  h=a nndulme1O.pvearlauteo r+C lniucmk2(.ovpa lause ;O
                                                                                 p e r a t o r ) } 
                                                                                   b r e a k ; 
                                                                                               d icsaasbel e'd-='{:g
                                                                                 a m e S t a t e   ! =r=e s'upllta y=i nngu'm}1
                                                                                 . v a l u e   -   n u m 2 . vcallauses;N
                                                                                 a m e = { ` 
                                                                                         b r e a k ; 
                                                                                                     t e xcta-sxel  'f*o'n:t
                                                                                                     - m o n o   p y - 3  rreosuunldte d=- xnlu mt1r.avnasliutei o*n -naulml2 .bvoarldueer;-
                                                                                                     b - 2 
                                                                                                                   b r e a k ; 
                                                                                                                         a c t i v ec:absoer d'e/r'-:b
                                                                                                                         - 0   a c t i v e : tirfa n(snluamt2e.-vya-l[u2ep x=]=
                                                                                                                         =   0 )   { 
                                                                                                                                             $ { sseelteMcetsesdaOgpee(r"aCtaonrn o=t= =d iovpi
                                                                                                                                             d e   b y   z e r o ! " ) ; 
                                                                                                                                                     ?   ' b g - t e arle-t5u0r0n ;t
                                                                                                                                                     e x t - w h i t e   b}o
                                                                                                                                                     r d e r - t e a l - 7r0e0s'u
                                                                                                                                                     l t   =   n u m 1 . v a l u e   /   n:u m'2b.gv-aslluaet;e
                                                                                                                                                     - 8 0 0   t e x t - silfa t(e!-N4u0m0b ehro.viesrI:nbtge-gselra(tree-s7u0l0t )b)o r{d
                                                                                                                                                     e r - s l a t e - 9 5 0 'r}e
                                                                                                                                                     s u l t   =   N u m b e r ( r`e}s
                                                                                 u l t . t o F i x e d ( 2>)
                                                                                 ) ; 
                                                                                   } 
                                                                                   { o p } 
                                                                                             b r e a k ; 
                                                                                 < / b u t t o n >d
                                                                                 e f a u l t : 
                                                                                       ) ) } 
                                                                                         r e t u r<n/;d
                                                                                 i v > 
                                                                                  
                                                                                   } 
                                                                                  
                                                                                   { / *c oFnosott enre wANcutmiboenrs:  *G/a}m
                                                                                 e N u m b e r   =< d{i
                                                                                                      v   c l a s s N aimde:= "`gcraildc -g$r{iDda-tceo.lnso-w1( )g}a`p,-
                                                                                                    4 " > 
                                                                                           v a l u e :{ graemseuSltta,t
                                                                                             e   = = =   ' w oins'U s&e&d :( 
                                                                                 f a l s e 
                                                                                   }<;B
                                                                                   u
                                                                                   t t o n 
                                                                                       c o n s t   r e m a i n ivnagrNiuamnbte=r"sa c=c ennutm"b
                                                                                   e r s . m a p ( n   = >   { 
                                                                                     o n C l i c k = {igfe n(enr.aitde G=a=m=e }n
                                                                                   u m 1 . i d   | |   n . i d  c=l=a=s snNuamm2e.=i"dw)- frueltlu"r
                                                                                   n   {   . . . n ,   i s U>s
                                                                                   e d :   t r u e   } ; 
                                                                                         < A r r o wrPeattuhrInc onn; 
                                                                                   c l a s s N a}m)e;=
                                                                                   "
                                                                                   w - 5   h - 5s eitnNluimnbee rmsr(-[2.". ./r>e
                                                                                   m a i n i n g N u m b e r s ,P lnaeyw NAugmabienr
                                                                                   ] ) ; 
                                                                                                s e t<S/eBluetcttoend>N
                                                                                   u m b e r I d ( n u l)l})
                                                                                   ; 
                                                                                                s<e/tdSievl>e
                                                                                   c t e d O p e<r/adtiovr>(
                                                                                   n u l l )<;/
                                                                                   d i v > 
                                                                                       s)e;t
                                                                                   M}essage('');
                                                                                     }
                                                                                     };
                                                                                   
                                                                                     const handleOperatorClick = (op: Operator) => {
                                                                                           if (gameState !== 'playing') return;
                                                                                       if (['(', ')'].includes(op)) return;
                                                                                   
                                                                                       if (!selectedNumberId) {
                                                                                               setMessage("Select a number first!");
                                                                                         return;
                                                                                     }
                                                                                   
                                                                                       setSelectedOperator(op);
                                                                                       setMessage('');
                                                                                     };
                                                                                   
                                                                                     const visibleNumbers = numbers.filter(n => !n.isUsed);
                                                                                   
                                                                                     return (
                                                                                       <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0f172a] text-slate-100 font-sans selection:bg-indigo-500/30">
                                                                                         {/* Header */}
                                                                                             <header className="mb-8 text-center space-y-2">
                                                                                                     <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-indigo-400 to-teal-400 bg-clip-text text-transparent tracking-tight">
                                                                                                               NumCrunch
                                                                                                       </h1>h1>
                                                                                             
                                                                                               {/* Difficulty Selector */}
                                                                                                     <div className="flex justify-center">
                                                                                                               <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
                                                                                                                 {(['easy', 'medium', 'hard'] as Difficulty[]).map(level => (
                                                                                                                      <button
                                                                                                                                        key={level}
                                                                                                                                        onClick={() => setDifficulty(level)}
                                                                                                                                        className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-300 ${
                                                                                                                                                            difficulty === level
                                                                                                                                                              ? 'bg-indigo-500 text-white shadow-lg'
                                                                                                                                                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                                                                                                                                          }`}
                                                                                                                                      >
                                                                                                                        {level}
                                                                                                                        </button>button>
                                                                                                                    ))}
                                                                                                                 </div>div>
                                                                                                       </div>div>
                                                                                               </header>header>
                                                                                       
                                                                                         {/* Main Game Card */}
                                                                                             <div className="w-full max-w-lg bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
                                                                                               {/* Top Controls */}
                                                                                                     <div className="flex justify-between items-center mb-6">
                                                                                                               <Button
                                                                                                                             variant="ghost"
                                                                                                                             onClick={generateGame}
                                                                                                                             className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-slate-500 hover:text-white"
                                                                                                                           >
                                                                                                                           <ArrowPathIcon className="w-4 h-4" />
                                                                                                                           Reset
                                                                                                                 </Button>Button>
                                                                                                     
                                                                                                               <div className="text-center relative">
                                                                                                                           <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Target</span>span>
                                                                                                                           <div className="text-5xl font-mono font-bold text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
                                                                                                                             {target}
                                                                                                                             </div>div>
                                                                                                                 </div>div>
                                                                                                     
                                                                                                               <Button
                                                                                                                             variant="ghost"
                                                                                                                             onClick={() => setShowSolution(!showSolution)}
                                                                                                                             className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-slate-500 hover:text-yellow-400"
                                                                                                                           >
                                                                                                                           <LightBulbIcon className="w-4 h-4" />
                                                                                                                           Hint
                                                                                                                 </Button>Button>
                                                                                                       </div>div>
                                                                                             
                                                                                               {/* Solution Display */}
                                                                                               {showSolution && (
                                                                                                                  <div className="mb-4 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                                                                                                                              <p className="text-yellow-400 text-sm font-mono text-center">
                                                                                                                                            💡 {solution}
                                                                                                                                </p>p>
                                                                                                                    </div>div>
                                                                                                     )}
                                                                                             
                                                                                               {/* Working Area */}
                                                                                                     <div className="h-16 mb-4 flex items-center justify-center gap-4 text-2xl font-mono text-slate-300">
                                                                                                       {selectedNumberId ? (
                                                                                                                    <>
                                                                                                                                  <span className="text-white font-bold">{numbers.find(n => n.id === selectedNumberId)?.value}</span>span>
                                                                                                                      {selectedOperator && <span className="text-teal-400">{selectedOperator}</span>span>}
                                                                                                                      {selectedOperator && <span className="text-slate-600 animate-pulse">?</span>span>}
                                                                                                                      </>>
                                                                                                                  ) : (
                                                                                                                    <span className="text-slate-600 text-sm font-sans">Select a number to start...</span>span>
                                                                                                               )}
                                                                                                       </div>div>
                                                                                             
                                                                                               {/* Game Numbers */}
                                                                                                     <div className="grid grid-cols-4 gap-3 mb-8">
                                                                                                       {visibleNumbers.map((num) => (
                                                                                                                    <button
                                                                                                                                    key={num.id}
                                                                                                                                    onClick={() => handleNumberClick(num.id)}
                                                                                                                                    disabled={gameState !== 'playing'}
                                                                                                                                    className={`
                                                                                                                                                    aspect-square rounded-2xl text-2xl md:text-3xl font-bold font-mono
                                                                                                                                                                    transition-all duration-300 flex items-center justify-center relative group
                                                                                                                                                                                    ${selectedNumberId === num.id
                                                                                                                                                                                                        ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/30 scale-105 z-10'
                                                                                                                                                                                                        : 'bg-slate-700 text-slate-200 hover:bg-slate-600 border-b-4 border-slate-900 active:border-b-0 active:translate-y-[4px]'}
                                                                                                                                                                                                                      `}
                                                                                                                                  >
                                                                                                                      {num.value}
                                                                                                                      </button>button>
                                                                                                                  ))}
                                                                                                       </div>div>
                                                                                             
                                                                                               {/* Message / Status */}
                                                                                                     <div className="h-6 mb-4 text-center">
                                                                                                       {message && (
                                                                                                                    <span className={`text-sm font-bold ${gameState === 'won' ? 'text-teal-400' : 'text-rose-400 animate-pulse'}`}>
                                                                                                                      {message}
                                                                                                                      </span>span>
                                                                                                               )}
                                                                                                       </div>div>
                                                                                             
                                                                                               {/* Operator Pad */}
                                                                                                     <div className="grid grid-cols-4 gap-2 mb-6">
                                                                                                       {['+', '-', '*', '/'].map((op) => (
                                                                                                                    <button
                                                                                                                                    key={op}
                                                                                                                                    onClick={() => handleOperatorClick(op as Operator)}
                                                                                                                                    disabled={gameState !== 'playing'}
                                                                                                                                    className={`
                                                                                                                                                    text-xl font-mono py-3 rounded-xl transition-all border-b-2
                                                                                                                                                                    active:border-b-0 active:translate-y-[2px]
                                                                                                                                                                                    ${selectedOperator === op
                                                                                                                                                                                                        ? 'bg-teal-500 text-white border-teal-700'
                                                                                                                                                                                                        : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border-slate-950'}
                                                                                                                                                                                                                      `}
                                                                                                                                  >
                                                                                                                      {op}
                                                                                                                      </button>button>
                                                                                                                  ))}
                                                                                                       </div>div>
                                                                                             
                                                                                               {/* Footer Actions */}
                                                                                                     <div className="grid grid-cols-1 gap-4">
                                                                                                       {gameState === 'won' && (
                                                                                                                    <Button
                                                                                                                                    variant="accent"
                                                                                                                                    onClick={generateGame}
                                                                                                                                    className="w-full"
                                                                                                                                  >
                                                                                                                                  <ArrowPathIcon className="w-5 h-5 inline mr-2" />
                                                                                                                                  Play Again
                                                                                                                      </Button>Button>
                                                                                                               )}
                                                                                                       </div>div>
                                                                                               </div>div>
                                                                                       </div>div>
                                                                                     );
                                                                                     }</></fdriovm>setMessage('');
    }
  };

  const handleOperatorClick = (op: Operator) => {
    if (gameState !== 'playing') return;
    if (['(', ')'].includes(op)) return;

    if (!selectedNumberId) {
      setMessage("Select a number first!");
      return;
    }
    setSelectedOperator(op);
    setMessage('');
  };

  const visibleNumbers = numbers.filter(n => !n.isUsed);

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-[#0f172a] text-slate-100 font-sans selection:bg-indigo-500/30">

      {/* Header */}
      <header className="mb-8 text-center space-y-2">
        <h1 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-indigo-400 to-teal-400 bg-clip-text text-transparent tracking-tight">
          NumCrunch
        </h1>

        {/* Difficulty Selector */}
        <div className="flex justify-center">
          <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
            {(['easy', 'medium', 'hard'] as Difficulty[]).map(level => (
              <button
                key={level}
                onClick={() => setDifficulty(level)}
                className={`px-3 py-1 rounded-md text-xs font-bold uppercase tracking-wider transition-all duration-300 ${difficulty === level
                    ? 'bg-indigo-500 text-white shadow-lg'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-700/50'
                  }`}
              >
                {level}
              </button>
            ))}
          </div>
        </div>
      </header>

      {/* Main Game Card */}
      <div className="w-full max-w-lg bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-3xl p-6 shadow-2xl relative overflow-hidden">

        {/* Top Controls */}
        <div className="flex justify-between items-center mb-6">
          <Button variant="ghost" onClick={generateGame} className="flex items-center gap-2 text-xs uppercase tracking-wider font-bold text-slate-500 hover:text-white">
            <ArrowPathIcon className="w-4 h-4" /> Reset
          </Button>

          <div className="text-center relative">
            <span className="text-slate-500 text-xs font-bold uppercase tracking-widest">Target</span>
            <div className="text-5xl font-mono font-bold text-white drop-shadow-[0_0_15px_rgba(99,102,241,0.5)]">
              {target}
            </div>
          </div>

          <div className={`flex flex-col items-end ${timeLeft <= 10 ? 'text-rose-500 animate-pulse' : 'text-slate-400'}`}>
            <div className="flex items-center gap-1 font-mono text-xl font-bold">
              <ClockIcon className="w-5 h-5" />
              {timeLeft}s
            </div>
          </div>
        </div>

        {/* Working Area */}
        <div className="h-16 mb-4 flex items-center justify-center gap-4 text-2xl font-mono text-slate-300">
          {selectedNumberId ? (
            <>
              <span className="text-white font-bold">{numbers.find(n => n.id === selectedNumberId)?.value}</span>
              {selectedOperator && <span className="text-teal-400">{selectedOperator}</span>}
              {selectedOperator && <span className="text-slate-600 animate-pulse">?</span>}
            </>
          ) : gameState === 'lost' ? (
            <span className="text-rose-500 font-bold animate-bounce">Time's Up! Game Over.</span>
          ) : (
            <span className="text-slate-600 text-sm font-sans">Select a number to start...</span>
          )}
        </div>

        {/* Game Numbers */}
        <div className="grid grid-cols-4 gap-3 mb-8">
          {visibleNumbers.map((num) => (
            <button
              key={num.id}
              onClick={() => handleNumberClick(num.id)}
              disabled={gameState !== 'playing'}
              className={`
                aspect-square rounded-2xl text-2xl md:text-3xl font-bold font-mono transition-all duration-300
                flex items-center justify-center relative group
                ${selectedNumberId === num.id
                  ? 'bg-indigo-500 text-white ring-4 ring-indigo-500/30 scale-105 z-10'
                  : gameState === 'lost' ? 'bg-slate-800 text-slate-600 opacity-50 cursor-not-allowed' : 'bg-slate-700 text-slate-200 hover:bg-slate-600 border-b-4 border-slate-900 active:border-b-0 active:translate-y-[4px]'}
              `}
            >
              {num.value}
            </button>
          ))}
        </div>

        {/* Message / Status */}
        <div className="h-6 mb-4 text-center">
          {message && (
            <span className={`text-sm font-bold ${gameState === 'won' ? 'text-teal-400' : 'text-rose-400 animate-pulse'}`}>
              {message}
            </span>
          )}
        </div>

        {/* Operator Pad */}
        <div className="grid grid-cols-4 gap-2 mb-6">
          {['+', '-', '*', '/'].map((op) => (
            <button
              key={op}
              onClick={() => handleOperatorClick(op as Operator)}
              disabled={gameState !== 'playing'}
              className={`
                text-xl font-mono py-3 rounded-xl transition-all border-b-2 active:border-b-0 active:translate-y-[2px]
                ${selectedOperator === op
                  ? 'bg-teal-500 text-white border-teal-700'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700 border-slate-950'}
              `}
            >
              {op}
            </button>
          ))}
        </div>

        {/* Footer Actions */}
        <div className="grid grid-cols-1 gap-4">
          {(gameState === 'won' || gameState === 'lost') && (
            <Button variant="accent" onClick={generateGame} className="w-full">
              <ArrowPathIcon className="w-5 h-5 inline mr-2" /> Play Again
            </Button>
          )}
        </div>

      </div>
    </div>
  );
}
