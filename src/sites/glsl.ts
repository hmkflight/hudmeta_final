// What every site shader starts with: the shared uniforms, the window camera, and a few noises.
// The camera is a window: uEye is where the viewer stands in front of it, in half-heights (z is a ratio, 1 = the site's own distance).
// Seen through a frame in the library the eye is further back and off to one side; walking in brings it to (0, 0, 1). That is the whole portal.

export const SITE_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0., 1.); }
`;

export const SITE_HEAD = /* glsl */ `
precision highp float;
uniform vec2 uRes;
uniform float uAspect;
uniform float uT;       // seconds, held in still mode
uniform float uArr;     // 0 blank moment, 1 settled; negative while the frame is being entered
uniform vec3 uEye;
uniform vec3 uCam;      // camera position
uniform vec3 uTgt;      // what it looks at
uniform vec3 uLens;     // focal (half-height units), distance of the window plane, spare
uniform vec2 uShift;    // sideways and upward lens shift
uniform float uSteps;   // march budget, 0.5 to 1
varying vec2 vUv;
const float PI = 3.14159265;
float sat(float x){ return clamp(x, 0., 1.); }
float hash11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float hash21(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * .1031); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.x + p3.y) * p3.z); }
vec2 hash22(vec2 p){ vec3 p3 = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); p3 += dot(p3, p3.yzx + 33.33); return fract((p3.xx + p3.yz) * p3.zy); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash21(i), hash21(i + vec2(1., 0.)), f.x), mix(hash21(i + vec2(0., 1.)), hash21(i + vec2(1., 1.)), f.x), f.y); }
float fbm(vec2 p){ float a = .5, s = 0.; for (int i = 0; i < 4; i++){ s += a * vnoise(p); p = mat2(1.6, 1.2, -1.2, 1.6) * p + 17.1; a *= .5; } return s; }
float smin(float a, float b, float k){ float h = max(k - abs(a - b), 0.) / k; return min(a, b) - h * h * k * .25; }
float smax(float a, float b, float k){ return -smin(-a, -b, k); }
mat2 rot(float a){ float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }
vec2 screen(){ return (vUv * 2. - 1.) * vec2(uAspect, 1.); }
void siteRay(vec2 q, out vec3 ro, out vec3 rd){
  vec3 f = normalize(uTgt - uCam);
  vec3 r = normalize(cross(f, vec3(0., 1., 0.)));
  vec3 u = cross(r, f);
  float F = uLens.x, D = uLens.y, s = D / F;
  vec3 P = uCam + f * D + s * ((q.x + uShift.x) * r + (q.y + uShift.y) * u);
  ro = uCam + s * (uEye.x * r + uEye.y * u) - f * D * (uEye.z - 1.);
  rd = normalize(P - ro);
}
vec3 toLin(vec3 c){ return c * c; }
vec3 toDisp(vec3 c){ return sqrt(max(c, 0.)); }
`;
