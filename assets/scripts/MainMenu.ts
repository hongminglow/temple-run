import { _decorator, assetManager, Component, director, Node, resources, log, EventTouch, input, Input } from "cc";
const { ccclass, property } = _decorator;

@ccclass("MainMenu")
export class MainMenu extends Component {
	start() {
		log("🚀 MainMenu started successfully!");
		log("📍 MainMenu script attached to node:", this.node.name);

		// Add global touch debugging
		this.node.on(Input.EventType.TOUCH_START, this.onTouchStart, this);
		input.on(Input.EventType.TOUCH_START, this.onGlobalTouch, this);
	}

	update(deltaTime: number) {}

	onBtnPlay() {
		log("🎉 BUTTON CLICKED! MainMenu.onBtnPlay() called");
		console.log("btn clicked..");

		log("📋 Loading level-001 scene...");
		director.loadScene("level-001");
	}

	onTouchStart(event: EventTouch) {
		log("👆 Touch detected on Canvas node at:", event.getLocation());
	}

	onGlobalTouch(event: EventTouch) {
		log("🌍 Global touch detected at:", event.getLocation());
	}

	onDestroy() {
		// Clean up listeners
		this.node.off(Input.EventType.TOUCH_START, this.onTouchStart, this);
		input.off(Input.EventType.TOUCH_START, this.onGlobalTouch, this);
	}
}
