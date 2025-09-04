import { _decorator, Animation, AnimationClip, Component, Node, SkeletalAnimation } from "cc";
const { ccclass, property } = _decorator;

@ccclass("AnimationController")
export class AnimationController extends Component {
	@property(SkeletalAnimation)
	skeletalAnimation: SkeletalAnimation;

	@property(AnimationClip)
	idleClip: AnimationClip = null;

	@property(AnimationClip)
	danceClip: AnimationClip = null;

	@property(AnimationClip)
	fastRunClip: AnimationClip = null;

	@property(AnimationClip)
	fallingClip: AnimationClip = null;

	@property(AnimationClip)
	fallingDownClip: AnimationClip = null;

	start() {
		if (!this.skeletalAnimation) {
			this.skeletalAnimation = this.node.getComponent(SkeletalAnimation);
		}

		this.debugAnimationClips();
	}

	debugAnimationClips() {
		if (this.skeletalAnimation && this.skeletalAnimation.clips) {
			console.log("=== Available Skeletal Animation Clips ===");
			this.skeletalAnimation.clips.forEach((clip, index) => {
				console.log(`${index}: "${clip.name}" - Duration: ${clip.duration}s`);
			});
			console.log("=== End Skeletal Animation Clips ===");
		}
	}

	playIdle() {
		if (this.idleClip && this.skeletalAnimation) {
			console.log("Playing idle animation:", this.idleClip.name);
			this.skeletalAnimation.play(this.idleClip.name);
		} else {
			console.error("Idle clip not assigned or skeletal animation component missing!");
		}
	}

	playDance() {
		if (this.danceClip && this.skeletalAnimation) {
			console.log("Playing run animation:", this.danceClip.name);
			this.skeletalAnimation.play(this.danceClip.name);
		} else {
			console.error("Run clip not assigned or skeletal animation component missing!");
		}
	}

	playFastRun() {
		if (this.fastRunClip && this.skeletalAnimation) {
			console.log("Playing fast run animation:", this.fastRunClip.name);
			this.skeletalAnimation.play(this.fastRunClip.name);
		} else {
			console.error("Fast run clip not assigned or skeletal animation component missing!");
		}
	}

	playFalling() {
		if (this.fallingClip && this.skeletalAnimation) {
			console.log("Playing idle animation:", this.fallingClip.name);
			this.skeletalAnimation.play(this.fallingClip.name);
		} else {
			console.error("Idle clip not assigned or skeletal animation component missing!");
		}
	}

	playFallingDown() {
		if (this.fallingDownClip && this.skeletalAnimation) {
			console.log("Playing idle animation:", this.fallingDownClip.name);
			this.skeletalAnimation.play(this.fallingDownClip.name);
		} else {
			console.error("Idle clip not assigned or skeletal animation component missing!");
		}
	}

	stopAll() {
		if (this.skeletalAnimation) {
			this.skeletalAnimation.stop();
		}
	}
}
