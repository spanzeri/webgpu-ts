struct Uniforms {
    proj: mat4x4f,
    view: mat4x4f,
}

@group(0) @binding(0) var<uniform> uniforms: Uniforms;

@vertex
fn vs_main(
    @location(0) position: vec3f,
) -> @builtin(position)vec4f {
    return uniforms.proj * uniforms.view * vec4f(position, 1.0);
}

@fragment
fn ps_main(@builtin(position) pixel: vec4f) -> @location(0) vec4f {
    return vec4f(1.0, 0.5, pixel.w, 1.0);
}

