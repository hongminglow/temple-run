import { _decorator, Component, director, Node } from "cc";
const { ccclass, property } = _decorator;

@ccclass("UIManager")
export class UIManager extends Component {
	@property(Node)
	uiLevelFailure: Node;
	@property(Node)
	uiLevelSuccess: Node;
	@property(Node)
	uiLevelComplete: Node;

	start() {
		director.getScene().on("level_failed", this.onEvent_LevelFailed, this);
		director.getScene().on("level_success", this.onEvent_LevelSuccess, this);
	}

	update(deltaTime: number) {}

	onBtnReplay() {
		let scene = director.getScene().name;
		director.loadScene(scene);
	}

	onBtnMainMenu() {
		director.loadScene("main");
	}

	onBtnNext() {
		let currentScene = director.getScene().name;
		if (currentScene === "level-001") {
			director.loadScene("level-002");
		}

		if (currentScene === "level-002") {
			director.loadScene("level-003");
		}
	}

	onEvent_LevelFailed() {
		this.uiLevelFailure.active = true;
	}

	onEvent_LevelSuccess() {
		if (director.getScene().name == "level-003") {
			this.uiLevelComplete.active = true;
		} else {
			this.uiLevelSuccess.active = true;
		}
	}
}
