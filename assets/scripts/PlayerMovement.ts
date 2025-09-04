import {
	_decorator,
	Component,
	director,
	EventKeyboard,
	game,
	Input,
	input,
	KeyCode,
	Node,
	RigidBody,
	tween,
	Vec3,
} from "cc";
import { AnimationController } from "./AnimationController";
const { ccclass, property } = _decorator;

@ccclass("PlayerMovement")
export class PlayerMovement extends Component {
	@property(RigidBody)
	rigidBody: RigidBody;

	@property(AnimationController)
	animationController: AnimationController;

	@property(Number)
	forwardForce: number = 500;

	@property(Number)
	laneDistance: number = 4;

	@property(Number)
	laneChangeSpeed: number = 0.3;

	// Lane system
	private currentLane: number = 0; // -1 = left, 0 = center, 1 = right
	private targetX: number = 0; // Target X position
	private isChangingLanes: boolean = false;
	private isMoving: boolean = false;

	// Lane positions
	private readonly LANE_POSITIONS = {
		LEFT: -4, // Left lane
		CENTER: 0, // Center lane
		RIGHT: 4, // Right lane
	};

	start() {
		if (!this.node) {
			console.error("PlayerMovement: this.node is null!");
			return;
		}

		if (!this.animationController) {
			this.animationController = this.node.getComponent(AnimationController);
		}

		if (!this.rigidBody) {
			this.rigidBody = this.node.getComponent(RigidBody);
		}

		// Only proceed if components exist
		if (!this.animationController || !this.rigidBody) {
			console.error("Missing required components on PlayerMovement!");
			return;
		}

		// Set initial position to center lane
		this.currentLane = 0;
		this.targetX = this.LANE_POSITIONS.CENTER;
		this.node.setPosition(this.targetX, this.node.position.y, this.node.position.z);

		// Limit the frame rate to 61 FPS to avoid high refresh rate
		game.frameRate = 61;
		input.on(Input.EventType.KEY_DOWN, this.onKeyDown, this);
		input.on(Input.EventType.KEY_UP, this.onKeyUp, this);

		this.animationController.playIdle();
	}

	update(deltaTime: number) {
		// Null exception checking
		if (!this.enabled || !this.node || !this.rigidBody) return;

		// Force player to move forward
		let force = new Vec3(0, 0, this.forwardForce * deltaTime);
		this.rigidBody.applyForce(force);

		this.updateAnimation();

		if (this.node.position.y < -10) {
			this.onPlayerDie();
		}
	}

	private updateAnimation() {
		if (!this.animationController || !this.rigidBody || !this.enabled) return;

		// Check if player is moving forward (velocity check)
		let velocity = new Vec3();
		this.rigidBody.getLinearVelocity(velocity);
		let isCurrentlyMoving = Math.abs(velocity.z) > 1;

		// Only change animation if movement state changed
		if (isCurrentlyMoving !== this.isMoving) {
			// Remove the && condition
			this.isMoving = isCurrentlyMoving;

			if (this.isMoving) {
				console.log("Starting run animation");
				this.animationController.playFastRun();
			} else {
				console.log("Starting idle animation");
				this.animationController.playIdle();
			}
		}
	}

	private moveToLane(direction: number) {
		// Prevent multiple lane changes at once
		if (this.isChangingLanes) return;

		// Calculate new lane
		const newLane = this.currentLane + direction;

		// Check lane boundaries (-1 to 1)
		if (newLane < -1 || newLane > 1) {
			console.log("Already at edge lane!");
			return;
		}

		// Update current lane
		this.currentLane = newLane;

		// Get target X position
		switch (this.currentLane) {
			case -1:
				this.targetX = this.LANE_POSITIONS.LEFT;
				break;
			case 0:
				this.targetX = this.LANE_POSITIONS.CENTER;
				break;
			case 1:
				this.targetX = this.LANE_POSITIONS.RIGHT;
				break;
		}

		console.log(`Moving to lane ${this.currentLane}, target X: ${this.targetX}`);

		// Animate to new position
		this.animateLaneChange();
	}

	private animateLaneChange() {
		this.isChangingLanes = true;

		const currentPos = this.node.position;
		const targetPos = new Vec3(this.targetX, currentPos.y, currentPos.z);

		// Use tween for smooth lane change
		tween(this.node)
			.to(this.laneChangeSpeed, { position: targetPos })
			.call(() => {
				this.isChangingLanes = false;
				console.log(`Lane change complete. Now at lane ${this.currentLane}`);
			})
			.start();
	}

	// Alternative method using RigidBody
	private moveToLanePhysics(direction: number) {
		if (this.isChangingLanes) return;

		const newLane = this.currentLane + direction;
		if (newLane < -1 || newLane > 1) return;

		this.currentLane = newLane;

		switch (this.currentLane) {
			case -1:
				this.targetX = this.LANE_POSITIONS.LEFT;
				break;
			case 0:
				this.targetX = this.LANE_POSITIONS.CENTER;
				break;
			case 1:
				this.targetX = this.LANE_POSITIONS.RIGHT;
				break;
		}

		// Use diagonal movement that maintains forward momentum
		this.diagonalLaneChange(direction);
	}

	private diagonalLaneChange(direction: number) {
		this.isChangingLanes = true;

		const currentPos = this.node.position;

		// Calculate diagonal movement - move forward while sliding sideways
		const forwardDistance = 1; // How far forward to move during lane change
		const targetZ = currentPos.z + forwardDistance; // Continue moving forward

		const startPos = currentPos.clone();
		const targetPos = new Vec3(this.targetX, currentPos.y, targetZ);

		console.log(`Diagonal lane change: ${startPos.x},${startPos.z} → ${targetPos.x},${targetPos.z}`);

		// DON'T clear velocity - let forward momentum continue
		// The key change: we keep the forward velocity!

		// Use smooth diagonal tween
		tween(this.node)
			.to(
				0.2,
				{
					// Slightly longer duration for natural diagonal movement
					position: targetPos,
				},
				{
					easing: "sineOut",
				}
			)
			.call(() => {
				this.isChangingLanes = false;
				// Ensure exact final X position (but allow Z to continue)
				const finalPos = this.node.position;
				this.node.setPosition(this.targetX, finalPos.y, finalPos.z);
				console.log(`Diagonal lane change complete. Lane: ${this.currentLane}, X: ${this.targetX}`);
			})
			.start();
	}

	private onPlayerDie() {
		console.log("You lose!");
		this.enabled = false;

		// Stop all physics movement by setting velocity to zero
		if (this.rigidBody) {
			this.rigidBody.setLinearVelocity(new Vec3(0, 0, 0));
			this.rigidBody.setAngularVelocity(new Vec3(0, 0, 0));
		}

		// Play death animation
		if (this.animationController) {
			this.animationController.playFalling();
		}

		director.getScene().emit("level_failed");
	}

	onKeyDown(event: EventKeyboard) {
		if (event.keyCode == KeyCode.KEY_A) {
			console.log("a pressed..");
			this.moveToLanePhysics(1);
		}

		if (event.keyCode == KeyCode.KEY_D) {
			console.log("d pressed..");
			this.moveToLanePhysics(-1);
		}
	}

	onKeyUp(event: EventKeyboard) {}

	onDestroy() {
		input.off(Input.EventType.KEY_DOWN, this.onKeyDown, this);
		input.off(Input.EventType.KEY_UP, this.onKeyUp, this);
	}
}
