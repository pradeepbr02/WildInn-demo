// The mesh and ripple masks use coordinates in the original landscape artwork.
// The portrait file is a crop of the same riverbank.
export const riverVertex = `
  attribute vec2 point;
  uniform vec4 crop;
  uniform vec2 sourceRange;
  uniform vec3 camera;
  varying vec2 uv;
  varying vec2 river;

  void main() {
    uv = point * crop.xy + crop.zw;
    river = vec2(sourceRange.x + uv.x * sourceRange.y, uv.y);
    vec2 tiger = (river - vec2(0.685, 0.43)) / vec2(0.145, 0.29);
    float coat = 1.0 - smoothstep(0.83, 1.20, length(tiger));
    float water = smoothstep(0.57, 1.0, river.y);
    float woods = 0.20 * (1.0 - smoothstep(0.06, 0.54, river.x));
    float depth = mix(0.07 + woods + water * 0.79, 0.47, coat);

    // Pin the outside edge to the photograph. Inside, each vertex projects
    // according to its distance from the camera, with the tiger on one plane.
    vec2 edge = min(point, 1.0 - point);
    float interior = smoothstep(0.0, 0.09, min(edge.x, edge.y));
    vec2 screen = vec2(2.0 * point.x - 1.0, 1.0 - 2.0 * point.y);
    float advance = camera.z * depth * 0.12 * interior;
    vec2 slide = vec2(-0.065, 0.044) * camera.xy * depth * interior;
    gl_Position = vec4(screen + slide - vec2(0.18, 0.12) * advance, 0.0, 1.0 - advance);
  }
`;

export const riverFragment = `
  precision highp float;
  uniform sampler2D photograph;
  uniform float seconds;
  uniform vec2 sourceRange;
  uniform vec3 touchWave;
  varying vec2 uv;
  varying vec2 river;

  void main() {
    float water = smoothstep(0.68, 0.94, river.y);
    vec2 sampleAt = uv;
    float crest = 0.0;
    if (water > 0.0) {
      // Layers of short crossing waves stretch as they approach the camera.
      float bankDistance = log(1.0 + (river.y - 0.66) * 5.0);
      float current = sin(bankDistance * 76.0 + river.x * 13.0 - seconds * 1.72);
      float crossing = sin(bankDistance * 44.0 - river.x * 21.0 + seconds * 1.11);
      float wave = current * 0.62 + crossing * 0.38;
      vec2 fromPaw = (river - vec2(0.716, 0.667)) * vec2(1.0, 2.8);
      float radius = length(fromPaw);
      float wake = sin(radius * 116.0 - seconds * 2.8) * (1.0 - smoothstep(0.07, 0.53, radius));
      sampleAt.x += wave * water * 0.0026 / sourceRange.y;
      sampleAt.y += (crossing * 0.0018 + wake * 0.0035) * water;
      crest = water * (wave * 0.032 + wake * 0.024);
      if (touchWave.z < 2.0) {
        float front = length((river - touchWave.xy) * vec2(1.0, 2.8)) - touchWave.z * 0.16;
        float ring = sin(front * 285.0) * exp(-abs(front) * 80.0);
        ring *= (1.0 - smoothstep(0.2, 2.0, touchWave.z)) * smoothstep(0.68, 0.74, river.y);
        sampleAt.y += ring * 0.005;
        crest += ring * 0.075;
      }
    }
    vec3 color = texture2D(photograph, sampleAt).rgb;
    float sun = smoothstep(0.18, 0.67, dot(color, vec3(0.30, 0.59, 0.11)));
    gl_FragColor = vec4(color + vec3(1.0, 0.86, 0.56) * sun * crest, 1.0);
  }
`;
