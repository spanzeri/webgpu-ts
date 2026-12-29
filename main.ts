export {}

async function load_text(url: string): Promise<string> {
    const respose = await fetch(url)
    return await respose.text()
}

class Vec3 {
    public x: number
    public y: number
    public z: number

    constructor(x: number, y: number, z: number) {
        this.x = x
        this.y = y
        this.z = z
    }

    static normalize(v: Vec3): Vec3 {
        return Vec3.div(v, Math.hypot(v.x, v.y, v.z))
    }

    static mul(v: Vec3, s: number): Vec3 {
        return new Vec3(v.x * s, v.y * s, v.z * s)
    }

    static div(v: Vec3, s: number): Vec3 {
        return new Vec3(v.x / s, v.y / s, v.z / s)
    }

    static add(a: Vec3, b: Vec3): Vec3 {
        return new Vec3(a.x + b.x, a.y + b.y, a.z + b.z)
    }

    static sub(a: Vec3, b: Vec3): Vec3 {
        return new Vec3(a.x - b.x, a.y - b.y, a.z - b.z)
    }

    static length(v: Vec3): number {
        return Math.hypot(v.x, v.y, v.z)
    }

    static square_length(v: Vec3): number {
        return v.x * v.x + v.y * v.y + v.z * v.z
    }

    static dot(a: Vec3, b: Vec3): number {
        return a.x * b.x + a.y * b.y + a.z * b.z
    }

    static cross(a: Vec3, b: Vec3): Vec3 {
        return new Vec3(
            a.y*b.z - a.z*b.y,
            a.z*b.x - a.x*b.z,
            a.x*b.y - a.y*b.x,
        )
    }
}

class Quat {
    public w :number= 1
    public x :number= 0
    public y :number= 0
    public z :number= 0

    constructor(w: number, x: number, y: number, z: number) {
        this.w = w
        this.x = x
        this.y = y
        this.z = z
    }

    static from_angles(pitch: number, yaw: number, roll: number): Quat {
        const cp = Math.cos(pitch * 0.5);   const sp = Math.sin(pitch * 0.5)
        const cy = Math.cos(yaw * 0.5);     const sy = Math.sin(yaw * 0.5)
        const cr = Math.cos(roll * 0.5);    const sr = Math.sin(roll * 0.5)

        return new Quat(
            cy * cp * cr + sy * sp * sr,
            cy * sp * cr + sy * cp * sr,
            sy * cp * cr - cy * sp * sr,
            cy * cp * sr - sy * sp * cr,
        );
    }

    to_m44(t = new Vec3(0, 0, 0)): Float32Array {
        const m = new Float32Array(16)

        m[ 0] = 1 - 2*(square(this.y) + square(this.z))
        m[ 1] = 2*(this.x * this.y + this.w * this.z)
        m[ 2] = 2*(this.x * this.z - this.w * this.y)

        m[ 4] = 2*(this.x * this.y - this.w * this.z)
        m[ 5] = 1 - 2*(square(this.x) + square(this.z))
        m[ 6] = 2*(this.y * this.z + this.w * this.x)

        m[ 8] = 2*(this.x * this.z + this.w * this.y)
        m[ 9] = 2*(this.y * this.z - this.w * this.x)
        m[10] = 1 - 2*(square(this.x) + square(this.y))

        m[12] = t.x
        m[13] = t.y
        m[14] = t.z
        m[15] = 1

        return m
    }
}

function deg_2_rad(deg: number): number {
    return deg * Math.PI / 180
}

function square(x: number): number {
    return x * x
}

function clamp(x: number, lo: number, hi: number): number {
    return Math.min(Math.max(lo, x), hi)
}

function m44_identity(): Float32Array {
    const mat = new Float32Array(16)
    mat[ 0] = 1
    mat[ 5] = 1
    mat[10] = 1
    mat[15] = 1
    return mat
}

function perspective(fov_y: number, aspect: number, near: number, far: number): Float32Array {
    const mat = new Float32Array(16)
    const f = 1 / Math.tan(fov_y / 2)

    mat[ 0] = f/aspect;  mat[ 4] = 0;   mat[ 8] = 0;                mat[12] = 0;
    mat[ 1] = 0;         mat[ 5] = f;   mat[ 9] = 0;                mat[13] = 0;
    mat[ 2] = 0;         mat[ 6] = 0;   mat[10] = far/(near-far);   mat[14] = far*near/(near-far);
    mat[ 3] = 0;         mat[ 7] = 0;   mat[11] = -1;               mat[15] = 0;

    return mat
}

function m44_inverse_orthonormal(a: Float32Array): Float32Array {
    const m = new Float32Array(16)
    m[ 0] = a[ 0]; m[ 4] = a[ 1]; m[ 8] = a[ 2]; m[12] = 0
    m[ 1] = a[ 4]; m[ 5] = a[ 5]; m[ 9] = a[ 6]; m[13] = 0
    m[ 2] = a[ 8]; m[ 6] = a[ 9]; m[10] = a[10]; m[14] = 0
    
    const t = Vec3.add(
        Vec3.add(
            Vec3.mul(new Vec3(m[0], m[1], m[2]), a[12]),
            Vec3.mul(new Vec3(m[4], m[5], m[6]), a[13]),
        ),
        Vec3.mul(new Vec3(m[8], m[9], m[10]), a[14]),
    )

    m[12] = -t.x
    m[13] = -t.y
    m[14] = -t.z
    m[15] = 1

    return m
}

function m44_mul(a: Float32Array, b: Float32Array): Float32Array {

    const m = new Float32Array(16)

    m[ 0] = a[ 0]*b[ 0] + a[ 4]*b[ 1] + a[ 8]*b[ 2] + a[12]*b[ 3]
    m[ 1] = a[ 1]*b[ 0] + a[ 5]*b[ 1] + a[ 9]*b[ 2] + a[13]*b[ 3]
    m[ 2] = a[ 2]*b[ 0] + a[ 6]*b[ 1] + a[10]*b[ 2] + a[14]*b[ 3]
    m[ 3] = a[ 3]*b[ 0] + a[ 7]*b[ 1] + a[11]*b[ 2] + a[15]*b[ 3]

    m[ 4] = a[ 0]*b[ 4] + a[ 4]*b[ 5] + a[ 8]*b[ 6] + a[12]*b[ 7]
    m[ 5] = a[ 1]*b[ 4] + a[ 5]*b[ 5] + a[ 9]*b[ 6] + a[13]*b[ 7]
    m[ 6] = a[ 2]*b[ 4] + a[ 6]*b[ 5] + a[10]*b[ 6] + a[14]*b[ 7]
    m[ 7] = a[ 3]*b[ 4] + a[ 7]*b[ 5] + a[11]*b[ 6] + a[15]*b[ 7]

    m[ 8] = a[ 0]*b[ 8] + a[ 4]*b[ 9] + a[ 8]*b[10] + a[12]*b[11]
    m[ 9] = a[ 1]*b[ 8] + a[ 5]*b[ 9] + a[ 9]*b[10] + a[13]*b[11]
    m[10] = a[ 2]*b[ 8] + a[ 6]*b[ 9] + a[10]*b[10] + a[14]*b[11]
    m[11] = a[ 3]*b[ 8] + a[ 7]*b[ 9] + a[11]*b[10] + a[15]*b[11]

    m[12] = a[ 0]*b[12] + a[ 4]*b[13] + a[ 8]*b[14] + a[12]*b[15]
    m[13] = a[ 1]*b[12] + a[ 5]*b[13] + a[ 9]*b[14] + a[13]*b[15]
    m[14] = a[ 2]*b[12] + a[ 6]*b[13] + a[10]*b[14] + a[14]*b[15]
    m[15] = a[ 3]*b[12] + a[ 7]*b[13] + a[11]*b[14] + a[15]*b[15]

    return m
}

function look_at(center: Vec3, target: Vec3, up = new Vec3(0, 1, 0)): Float32Array {
    const d = Vec3.sub(target, center)

    if (Math.abs(Vec3.length(d)) < 1e-9) {
        return m44_identity()
    }

    const f = Vec3.normalize(d)
    let s = Vec3.cross(up, f)
    if (Vec3.square_length(s) < square(1e-6))
        s = Vec3.cross(f, Math.abs(f.y) > 0.9 ? new Vec3(0, 0, 1) : new Vec3(0, 1, 0))
    s = Vec3.normalize(s)
    const u = Vec3.cross(s, f)

    const mat = new Float32Array(16)
    mat[ 0] =  s.x; mat[4] =  s.y; mat[ 8] =  s.z; mat[12] = Vec3.dot(s, center);
    mat[ 1] =  u.x; mat[5] =  u.y; mat[ 9] =  u.z; mat[13] = Vec3.dot(u, center);
    mat[ 2] = -f.x; mat[6] = -f.y; mat[10] = -f.z; mat[14] = Vec3.dot(f, center);
    mat[ 3] =    0; mat[7] =    0; mat[11] =    0; mat[15] = 1;
    return mat
}

class Camera {
    public pos: Vec3
    public yaw: number
    public pitch: number

    constructor(pos = new Vec3(0, 0, 0)) {
        this.pos = pos
        this.yaw = 0
        this.pitch = 0
    }

    compute_mat(): Float32Array {
        const q = Quat.from_angles(this.pitch, this.yaw, 0)
        return q.to_m44(this.pos)
    }

    compute_view(): Float32Array {
        return m44_inverse_orthonormal(this.compute_mat())
    }
}

enum Move {
    None    = 0,
    Forward = 1 << 0,
    Back    = 1 << 1,
    Right   = 1 << 2,
    Left    = 1 << 3,
}

(async () => {
    if (!navigator.gpu) {
        console.error("WebGPU not supported")
        return
    }

    const adapter = await navigator.gpu?.requestAdapter()
    if (!adapter) {
        return
    }

    const device = await adapter.requestDevice({})

    const canvas = document.querySelector<HTMLCanvasElement>("#canvas")!
    const context = canvas.getContext("webgpu")!
    const canvas_format = navigator.gpu.getPreferredCanvasFormat()

    context.configure({
        device: device,
        format: canvas_format,
    })

    const shader_text = await load_text("simple.wgsl")
    const shader_module = device.createShaderModule({ code: shader_text })

    const render_pipeline = device.createRenderPipeline({
        layout: "auto",
        vertex: {
            module: shader_module,
            entryPoint: "vs_main",
            buffers: [
                { arrayStride: 12, attributes: [{shaderLocation: 0, offset: 0, format: "float32x3"}] },
            ],
        },
        fragment: {
            module: shader_module,
            entryPoint: "ps_main",
            targets: [{ format: canvas_format }],
        },
        primitive: { topology: "triangle-list" },
        depthStencil: {
            format: "depth24plus",
            depthWriteEnabled: true,
            depthCompare: "less-equal",
        }
    })

    const mesh = [
        new Vec3(-0.5,  0.5, -3.0),
        new Vec3(-0.5, -0.5, -3.0),
        new Vec3( 0.5, -0.5, -3.0),
        new Vec3( 0.5,  0.5, -3.0),

        new Vec3(-0.5,  0.5, -1.0),
        new Vec3(-0.5, -0.5, -1.0),
        new Vec3( 0.5, -0.5, -1.0),
        new Vec3( 0.5,  0.5, -1.0),
    ]
    const vertices = new Float32Array(mesh.flatMap(v => [v.x, v.y, v.z]))
    const indices = new Uint16Array([0, 1, 2, 2, 3, 0, 4, 5, 6, 6, 7, 4])

    const buffers = {
        uniforms: device.createBuffer({
            size: 16 * 4 * 2,
            usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST,
        }),
    }

    const vertex_buffer = device.createBuffer({
        size: vertices.byteLength,
        usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST,
        mappedAtCreation: true
    })
    new Float32Array(vertex_buffer.getMappedRange()).set(vertices)
    vertex_buffer.unmap()

    const index_buffer = device.createBuffer({
        size: indices.byteLength,
        usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST,
        mappedAtCreation: true,
    })
    new Uint16Array(index_buffer.getMappedRange()).set(indices)
    index_buffer.unmap()

    const bind_group = device.createBindGroup({
        layout: render_pipeline.getBindGroupLayout(0),
        entries: [{ binding: 0, resource: { buffer: buffers.uniforms } }],
    })

    let depth_texture: GPUTexture
    let depth_texture_view: GPUTextureView

    let camera_move = Move.None

    let camera = new Camera()
    update_view()

    let prev_time = performance.now()

    const frame = () => {
        const curr_time = performance.now()
        const delta_time = (curr_time - prev_time) * 1e-3
        prev_time = curr_time

        if (camera_move != Move.None) {
            const MOVE_SPEED = 3
            let move = new Vec3(0, 0, 0)
            if (camera_move & Move.Forward) { move.z -= 1 }
            if (camera_move & Move.Back)    { move.z += 1 }
            if (camera_move & Move.Right)   { move.x += 1 }
            if (camera_move & Move.Left)    { move.x -= 1 }

            const cm = camera.compute_mat()
            const r = new Vec3(cm[0], cm[1], cm[2])
            const f = new Vec3(cm[8], cm[9], cm[10])

            camera.pos = Vec3.add(camera.pos, Vec3.add(
                Vec3.mul(r, move.x * MOVE_SPEED * delta_time),
                Vec3.mul(f, move.z * MOVE_SPEED * delta_time),
            ))

            update_view()
        }

        const out_texture_view = context.getCurrentTexture().createView()
        const encoder = device.createCommandEncoder()

        const pass = encoder.beginRenderPass({
            colorAttachments: [
                {
                    view: out_texture_view,
                    loadOp: "clear",
                    storeOp: "store",
                },
            ],
            depthStencilAttachment: {
                view: depth_texture_view,
                depthClearValue: 1.0,
                depthLoadOp: "clear",
                depthStoreOp: "discard",
            }
        })

        pass.setPipeline(render_pipeline)
        pass.setVertexBuffer(0, vertex_buffer)
        pass.setIndexBuffer(index_buffer, "uint16")
        pass.setBindGroup(0, bind_group)
        pass.drawIndexed(indices.length)

        pass.end()

        device.queue.submit([encoder.finish()])
    }

    function update_view() {
        const view = camera.compute_view()
        device.queue.writeBuffer(buffers.uniforms, 16*4, view.buffer);
    }

    function resize() {
        const dpr = window.devicePixelRatio
        canvas.width = Math.round(canvas.clientWidth * dpr)
        canvas.height = Math.round(canvas.clientHeight * dpr)

        const projection = perspective(60 * Math.PI / 180, canvas.width / canvas.height, 0.1, 100.0)
        device.queue.writeBuffer(buffers.uniforms,    0, projection.buffer);

        update_depth_texture()
    }

    function on_key_down(e: KeyboardEvent) {
        switch (e.key) {
            case "w": camera_move |= Move.Forward; break
            case "s": camera_move |= Move.Back; break
            case "d": camera_move |= Move.Right; break
            case "a": camera_move |= Move.Left; break
        }
    }

    function on_key_up(e: KeyboardEvent) {
        switch (e.key) {
            case "w": camera_move &= ~Move.Forward; break
            case "s": camera_move &= ~Move.Back; break
            case "d": camera_move &= ~Move.Right; break
            case "a": camera_move &= ~Move.Left; break
        }
    }

    function on_mouse_move(e: MouseEvent) {
        const PITCH_LIMIT = deg_2_rad(80)
        const ROTATION_SPEED = 0.01

        const left_click = (e.buttons & (1 << 0)) != 0
        if (left_click) {
            camera.yaw   = (camera.yaw - e.movementX * ROTATION_SPEED) % Math.PI
            camera.pitch = clamp(camera.pitch - e.movementY * ROTATION_SPEED, -PITCH_LIMIT, PITCH_LIMIT)

            update_view()
        }
    }

    resize()
    window.addEventListener("resize", resize)
    window.addEventListener("keydown", on_key_down)
    window.addEventListener("keyup", on_key_up)
    window.addEventListener("mousemove", on_mouse_move)

    function update_depth_texture() {
        depth_texture = device.createTexture({
            size: [canvas.width, canvas.height],
            format: "depth24plus",
            usage: GPUTextureUsage.RENDER_ATTACHMENT,
        })
        depth_texture_view = depth_texture.createView()
    }

    requestAnimationFrame(function loop() { frame(); requestAnimationFrame(loop) })
})()

