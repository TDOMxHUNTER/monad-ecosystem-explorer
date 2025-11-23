import * as THREE from 'three';

// Create the Monad shape curve (same as MonadLogoTunnel)
export function createMonadShape(size: number, radius: number, rotation: number) {
    const s = size / 2;
    const pts = [
        new THREE.Vector2(0, -s - radius),
        new THREE.Vector2(s + radius, 0),
        new THREE.Vector2(0, s + radius),
        new THREE.Vector2(-s - radius, 0),
    ];

    const cos = Math.cos(rotation);
    const sin = Math.sin(rotation);
    const rotatedPts = pts.map(p => new THREE.Vector2(
        p.x * cos - p.y * sin,
        p.x * sin + p.y * cos
    ));

    const curve = new THREE.CatmullRomCurve3(
        rotatedPts.map((p) => new THREE.Vector3(p.x, p.y, 0)),
        true,
        "centripetal"
    );

    return curve;
}

// Calculate position on the Monad tunnel for particles
export function calculateMonadTunnelPosition(index: number, total: number, radiusOuter: number = 3.0, depth: number = 0.55) {
    // Create the outer Monad curve
    const outerCurve = createMonadShape(radiusOuter, 0.9, Math.PI / 8);

    // Get point along the curve
    const t = index / total;
    const point = outerCurve.getPoint(t);

    // Add depth variation (z-axis)
    const zOffset = (Math.random() - 0.5) * depth;

    return new THREE.Vector3(point.x, point.y, point.z + zOffset);
}

// Calculate position for data markers on the outer ring
export function calculateMarkerPosition(index: number, total: number) {
    const outerCurve = createMonadShape(3.0, 0.9, Math.PI / 8);
    const t = index / total;
    const point = outerCurve.getPoint(t);

    // Slight outward offset for visibility
    const normal = new THREE.Vector2(point.x, point.y).normalize();
    const offset = 0.3;

    return new THREE.Vector3(
        point.x + normal.x * offset,
        point.y + normal.y * offset,
        point.z
    );
}
