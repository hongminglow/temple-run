import { _decorator, Camera, Component, Node, RigidBody, Vec3 } from "cc";
const { ccclass, property } = _decorator;

@ccclass("FollowTarget")
export class FollowTarget extends Component {
	@property(Node)
	target: Node;

	@property(Vec3)
	offset: Vec3 = new Vec3();

	@property(Number)
	followSpeed: number = 5.0; // Add smooth following speed

	@property({ tooltip: "Follow target on X axis" })
	followX: boolean = false; // Don't follow X to avoid shaking

	@property({ tooltip: "Follow target on Y axis" })
	followY: boolean = true; // Follow Y for jumps/falls

	@property({ tooltip: "Follow target on Z axis" })
	followZ: boolean = true; // Follow Z for forward movement

	start() {}

	tempPos = new Vec3();
	currentPos = new Vec3();

	update(deltaTime: number) {
		if (!this.target || !this.node) return;

		try {
			// Safe position access
			if (!this.target.position) {
				console.warn("FollowTarget: Target position is null");
				return;
			}

			// Get current camera position
			this.node.getPosition(this.currentPos);

			// Get target position with offset
			this.target.getPosition(this.tempPos);
			this.tempPos.add(this.offset);

			// Selective axis following to prevent camera shake
			const newPos = new Vec3(
				this.followX ? this.tempPos.x : this.currentPos.x, // Keep X fixed to avoid shaking
				this.followY ? this.tempPos.y : this.currentPos.y, // Follow Y for vertical movement
				this.followZ ? this.tempPos.z : this.currentPos.z // Follow Z for forward movement
			);

			// Apply smooth following with lerp
			Vec3.lerp(this.currentPos, this.currentPos, newPos, this.followSpeed * deltaTime);

			// Apply position safely
			if (this.node.position) {
				this.node.setPosition(this.currentPos);
			} else {
				console.warn("FollowTarget: Node position is null");
			}
		} catch (error) {
			console.error("FollowTarget update error:", error);
		}
	}
}
