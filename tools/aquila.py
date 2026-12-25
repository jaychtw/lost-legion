"""Build the lost legion's cast-gold eagle in Blender 5 and pack the game mesh.
Run from the project root with blender -b --factory-startup --python tools/aquila.py.
Pass -- --save-blend PATH to retain an editable file with separate sculpture layers.
"""
import base64
import math
import struct
import sys
from math import sin, cos, pi
from pathlib import Path

import bpy
from mathutils import Vector as V

HERE = Path(__file__).resolve().parent.parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# Design millimetres, Y up, +Z towards the Roman files. Convert on entering Blender.
GILT, RIDGE, OCHRE, CAVITY, EYE, TIP = range(6)
palette = [0xdda340, 0xffdc83, 0xba7423, 0x814510, 0x1f1511, 0xffc358]
materials = []
for name, code in zip(('Cast gold', 'Burnished edge', 'Tarnish', 'Recess', 'Garnet', 'Bright gilt'), palette):
    material = bpy.data.materials.new(name)
    material.diffuse_color = tuple(((code >> s & 255) / 255)**2.2 for s in (16, 8, 0)) + (1,)
    material.roughness = .31
    material.metallic = .82
    materials.append(material)

layers = []
vertices, faces, swatches = [], [], []


def xyz(p):
    return (p[0] * .001, -p[2] * .001, p[1] * .001)


def add(p, col):
    vertices.append(xyz(p))
    swatches.append(col)
    return len(vertices) - 1


def grid(rings, reverse=False):
    for first, second in zip(rings, rings[1:]):
        for i in range(len(first)):
            face = first[i-1], first[i], second[i], second[i-1]
            faces.append(face[::-1] if reverse else face)


def layer(name):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(vertices, [], faces)
    mesh.update()
    assert not mesh.validate(), name
    for m in materials:
        mesh.materials.append(m)
    attr = mesh.attributes.new('finish_index', 'INT', 'POINT')
    for slot, shade in zip(attr.data, swatches):
        slot.value = shade
    for f in mesh.polygons:
        f.material_index = swatches[f.vertices[0]]
        f.use_smooth = True
    obj = bpy.data.objects.new(name, mesh)
    scene.collection.objects.link(obj)
    layers.append(obj)
    vertices.clear()
    faces.clear()
    swatches.clear()


def lathe(rows, n=12):
    rings = []
    for y, x, z, w, d, col in rows:
        rings.append([add((x+w*sin(2*pi*i/n), y, z+d*cos(2*pi*i/n)), col) for i in range(n)])
    grid(rings)


def bead(pos, r, col, n=10, m=6):
    x, y, z = pos
    lathe([(y + r[1]*sin(t), x, z, r[0]*max(.01, cos(t)), r[2]*max(.01, cos(t)), col)
           for t in [pi*(i/m-.5) for i in range(m+1)]], n)


def wire(points, radii, col, n=7):
    points = list(map(V, points))
    rings = []
    for i, p in enumerate(points):
        axis = (points[min(i+1, len(points)-1)] - points[max(0, i-1)]).normalized()
        cross = axis.cross(V((0, 0, 1)) if abs(axis.z)<.85 else V((1, 0, 0))).normalized()
        other = axis.cross(cross)
        rings.append([add(p + (cross*cos(t*2*pi/n)+other*sin(t*2*pi/n))*radii[i], col) for t in range(n)])
    grid(rings)


def feather(origin, tip, width, thick, bend=0, primary=False, col=GILT):
    """Rolled edge with darker groove along the feather, raised central ridge."""
    a, b = V(origin), V(tip)
    axis = (b-a).normalized()
    cross = axis.cross(V((0, 0, 1))).normalized()
    normal = cross.cross(axis)
    rings = []
    profile = [(-1, 0, OCHRE), (-.69, .58, col), (0, 1, RIDGE), (.61, .51, col),
               (1, 0, OCHRE), (0, -.55, OCHRE)]
    if primary:
        profile = [(-1, 0, CAVITY), (-.84, .46, col), (-.23, .61, TIP), (-.12, .59, OCHRE),
                   (0, 1, RIDGE), (.11, .59, OCHRE), (.42, .54, GILT), (.9, .38, TIP),
                   (1, 0, CAVITY), (0, -.48, OCHRE)]
    for t, w in ([(0, .54), (.28, 1), (.64, .84), (.91, .47), (1, .025)] if primary
                 else [(0, .63), (.53, 1), (.83, .75), (1, .04)]):
        p = a.lerp(b, t) + cross*(bend*sin(pi*t)) + normal*(thick*.62*sin(pi*t))
        rings.append([add(p + cross*(x*width*w)+normal*(y*thick*w), c) for x,y,c in profile])
    grid(rings)


# The two mirrored fans have deeply notched, tapering outer primaries.
for side in (-1,1):
    s = side
    wire([(s*31,196,-4),(s*116,245,-10),(s*186,289,-13),(s*254,298,-20),(s*348,338,-36)],
         [39,46,31,18,1.8], OCHRE, 12)
    for i, (tx,ty) in enumerate([(419,401),(404,359),(394,319),(371,281),(345,249),(317,219),
                                  (289,191),(252,165),(213,143),(177,126),(142,113),(108,110)]):
        t = i/11
        feather((s*(164-121*t), 276-110*t, -22+i*1.5), (s*tx,ty,-54+28*t),
                30-5*t, 13, s*15, True, GILT if i%2 else TIP)
    for i in range(10):
        t=i/9
        feather((s*(117-82*t),256-84*t,6+i*.7), (s*(330-209*t),331-198*t,-18+20*t),
                24-3*t, 11, s*10, True, GILT)
    for j in range(2):
        for i in range(8-j):
            t=i/(7-j)
            feather((s*(92-61*t),246-63*t,22+j*9), (s*(263-174*t-42*j),321-162*t-7*j,17+j*10),
                    19-j*2, 8, s*5, False, TIP if i%3==0 else GILT)
    for i in range(8):
        t=i/7
        feather((s*(52+72*t),214+58*t,19), (s*(117+116*t),219+81*t,39),14,7,s*4)
    layer(('Dexter' if side < 0 else 'Sinister')+' wing • primaries and coverts')

for i in range(-3,4):
    feather((i*9,127,-23),(i*24,3+abs(i)*4,-85),17,7,i*2, True)
layer('Tail fan')

lathe([(72,0,-6,14,12,OCHRE),(101,0,-4,48,34,GILT),(143,0,2,68,48,OCHRE),
       (183,0,5,74,55,TIP),(219,-3,7,69,51,GILT),(254,-8,10,50,40,GILT),
       (281,-20,13,41,35,TIP),(306,-27,17,28,25,OCHRE),(315,-31,18,3,3,TIP)],20)
for j in range(5):
    width = [38,49,55,57,48][j]
    y = 112+j*25
    for i in range(-3,4):
        x=width*i/3
        z=[33,46,55,59,55][j]-17*(i/3)**2
        feather((x*.89,y+21,z+4),(x,y-15+abs(i)*3,z-2),11,7,.8*i,False,TIP if (i+j)%3==0 else GILT)
for s in (-1,1):
    for i in range(5):
        feather((-4+s*(16+4*i),272-6*i,39-i*3), (s*(8+13*i),214-8*i,66-5*i),13,8,s*2)
layer('Breast • chased scales and hackles')

# A profile head with a hooked beak, hooded eye and separately burnished brow.
lathe([(257,-21,17,27,31,GILT),(273,-31,19,47,41,GILT),(287,-42,23,54,47,GILT),
       (310,-48,21,49,43,TIP),(329,-45,19,38,34,GILT),(338,-40,17,20,22,TIP),
       (340,-39,16,5,5,RIDGE)],16)
wire([(-75,292,31),(-105,302,33),(-128,300,32),(-144,288,32),(-149,269,29),(-144,257,25)],
     [22,18,15,11,6,.5],TIP,10)
wire([(-77,278,31),(-103,278,33),(-127,282,30),(-138,276,27)],[14,9,6,.5],OCHRE)
wire([(-83,287,46),(-111,289,46),(-129,287,41)],[1.5,2.4,.5],CAVITY,5)
bead((-118,305,48),(5,2.4,1.7),CAVITY,6,4)
bead((-69,302,61),(16,13,7),OCHRE)
bead((-71,302,66),(9,8,5),EYE)
bead((-74,304,71),(2.2,1.9,1),RIDGE,6,4)
wire([(-94,307,57),(-77,312,68),(-55,319,64),(-31,318,54)],[3,6,4,.5],RIDGE)
for j in range(4):
    feather((-53+j*12,294,65-j*4),(-20+j*15,257-j*8,56-j*5),11,5,-5)
layer('Head • hooked beak and inset eye')

for s in (-1,1):
    wire([(s*31,106,8),(s*42,78,19),(s*46,43,32),(s*47,21,42)],[22,17,9,11],OCHRE,9)
    for j in range(3):
        feather((s*(23+j*11),146,40-j*2),(s*(37+j*7),78+j*3,34-j*4),11,8,4*s)
    for i in (-1,0,1):
        x=s*(46+13*i)
        wire([(s*46,27,32),(x,18,41),(x+i*4*s,9,49),(x+i*6*s,-1,44),(x+i*6*s,-4,32)],
             [8,7,5,4,.8],RIDGE,6)
wire([(-115,3,32),(-91,3,32),(91,3,32),(115,3,32)],[2,9,9,2],TIP,10)
lathe([(-52,0,0,27,27,OCHRE),(-42,0,0,41,41,GILT),(-34,0,0,43,43,RIDGE),(-8,0,0,56,56,OCHRE),
       (-6,0,0,65,65,GILT),(2,0,0,65,65,RIDGE),(7,0,0,54,54,GILT),(10,0,0,1,1,GILT)],16)
layer('Talons and pedestal')

if '--save-blend' in sys.argv:
    path = Path(sys.argv[sys.argv.index('--save-blend')+1]).resolve()
    bpy.ops.wm.save_as_mainfile(filepath=str(path))

# Export the evaluated Blender meshes, quantised to 1/32 mm, one draw call.
bpy.context.view_layer.update()
graph = bpy.context.evaluated_depsgraph_get()
points, triangles = [], []
for obj in layers:
    mesh = obj.evaluated_get(graph).data
    mesh.calc_loop_triangles()
    offset = len(points)
    for v, shade in zip(mesh.vertices,mesh.attributes['finish_index'].data):
        x, y, z = obj.matrix_world @ v.co
        points.append((round(x*32000),round(z*32000),-round(y*32000),shade.value))
    for tri in mesh.loop_triangles:
        triangles.append(tuple(offset+i for i in tri.vertices))
assert len(points)<65535
encoded = b''.join(struct.pack('<hhhB',*p) for p in points)+b''.join(struct.pack('<HHH',*f) for f in triangles)
js = '''// Generated in Blender by tools/aquila.py. One mesh, Y-up.
window.makeAquila=function(){
  const bytes=Uint8Array.from(atob('DATA'),c=>c.charCodeAt(0));
  const view=new DataView(bytes.buffer),n=COUNT,p=new Float32Array(3*n),c=new Float32Array(3*n);
  const palette=COLORS.map(v=>new THREE.Color(v));
  for(let i=0;i<n;i++){
    for(let j=0;j<3;j++)p[i*3+j]=view.getInt16(i*7+j*2,true)/32000;
    palette[bytes[i*7+6]].toArray(c,i*3);
  }
  const geo=new THREE.BufferGeometry(),inds=new Uint16Array((bytes.length-7*n)/2);
  for(let i=0;i<inds.length;i++)inds[i]=view.getUint16(7*n+i*2,true);
  geo.setAttribute('position',new THREE.BufferAttribute(p,3));
  geo.setAttribute('color',new THREE.BufferAttribute(c,3));
  geo.setIndex(new THREE.BufferAttribute(inds,1));geo.computeVertexNormals();
  const mesh=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({vertexColors:true,roughness:.31,metalness:.77,side:THREE.DoubleSide}));
  mesh.name='Aquila • cast and chased gold';mesh.castShadow=true;mesh.receiveShadow=true;
  const root=new THREE.Group();root.name='Aquila';root.add(mesh);return root;
};
'''.replace('COLORS',str(palette)).replace('COUNT',str(len(points))).replace('DATA',base64.b64encode(encoded).decode())
(HERE/'src'/'aquila.js').write_text(js)
print('Aquila', len(points),'vertices,',len(triangles),'triangles,',len(js),'JS characters.')
