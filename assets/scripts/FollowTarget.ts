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

	start() {}

	tempPos = new Vec3();
	update(deltaTime: number) {
		if (!this.target || !this.node) return;

		try {
			// Safe position access
			if (!this.target.position) {
				console.warn("FollowTarget: Target position is null");
				return;
			}

			this.target.getPosition(this.tempPos);
			this.tempPos.add(this.offset);

			// Vec3.lerp(this.node.position, this.node.position, tempPos, this.followSpeed * deltaTime);

			// Apply position safely
			if (this.node.position) {
				this.node.position = this.tempPos;
			} else {
				console.warn("FollowTarget: Node position is null");
			}
		} catch (error) {
			console.error("FollowTarget update error:", error);
		}
	}
}
