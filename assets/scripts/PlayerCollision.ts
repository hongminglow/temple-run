import {
	_decorator,
	BoxCollider,
	Component,
	director,
	ICollisionEvent,
	ITriggerEvent,
	Node,
	RigidBody,
	Vec3,
} from "cc";
import { PlayerMovement } from "./PlayerMovement";
import { AnimationController } from "./AnimationController";
const { ccclass, property } = _decorator;

@ccclass("PlayerCollision")
export class PlayerCollision extends Component {
	start() {
		let collider = this.node.getComponent(BoxCollider);
		collider.on("onCollisionEnter", this.onCollisionEnter, this);
		collider.on("onTriggerEnter", this.onTriggerEnter, this);
	}

	onDestroy() {
		let collider = this.node.getComponent(BoxCollider);
		collider.off("onCollisionEnter", this.onCollisionEnter, this);
		collider.off("onTriggerEnter", this.onTriggerEnter, this);
	}

	onCollisionEnter(event: ICollisionEvent) {
		if (event.otherCollider.node.name === "Obstacle") {
			let movement = this.node.getComponent(PlayerMovement);
			let rigidBody = this.node.getComponent(RigidBody);

			// const playerModel = this.node.getChildByName("Player");
			// let animationController = playerModel?.getComponent(AnimationController);
			let animationController = this.node.getComponent(AnimationController);

			// Completely disable movement component to prevent all input handling
			if (movement) {
				movement.enabled = false;
				// Call onDestroy to remove input listeners and prevent lane switching
				movement.onDestroy();
			}

			if (rigidBody) {
				rigidBody.setLinearVelocity(new Vec3(0, 0, 0));
				rigidBody.setAngularVelocity(new Vec3(0, 0, 0));
				rigidBody.type = RigidBody.Type.KINEMATIC;
			}

			if (animationController) {
				animationController.playFallingDown();

				// Delay the level failed event to let death animation play
				setTimeout(() => {
					director.getScene().emit("level_failed");
				}, 1000);
			} else {
				director.getScene().emit("level_failed");
			}
		}
	}

	onTriggerEnter(event: ITriggerEvent) {
		console.log("You win!");
		let movement = this.node.getComponent(PlayerMovement);
		let rigidBody = this.node.getComponent(RigidBody);
		let animationController = this.node.getComponent(AnimationController);

		// Completely disable movement component to prevent all input handling
		if (movement) {
			movement.enabled = false;
			// Call onDestroy to remove input listeners and prevent lane switching
			movement.onDestroy();
		}

		// Stop physics
		if (rigidBody) {
			rigidBody.setLinearVelocity(new Vec3(0, 0, 0));
			rigidBody.setAngularVelocity(new Vec3(0, 0, 0));
			rigidBody.type = RigidBody.Type.KINEMATIC;
		}

		const currentPos = this.node.position;
		this.node.setPosition(currentPos.x, currentPos.y + 0.5, currentPos.z);

		animationController.playDance();

		setTimeout(() => {
			director.getScene().emit("level_success");
		}, 1000);
	}

	update(deltaTime: number) {}
}
