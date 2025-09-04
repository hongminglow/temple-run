import { _decorator, Component, Label, Node } from "cc";
import { PlayerMovement } from "./PlayerMovement";
const { ccclass, property } = _decorator;

@ccclass("HUD_Distance")
export class HUD_Distance extends Component {
	@property(Node)
	player: Node;

	content: Label;

	start() {
		this.content = this.node.getComponent(Label);
	}

	update(deltaTime: number) {
		if (!this.player) return;
		let playerMovement = this.player.getComponent(PlayerMovement);
		if (!playerMovement || !playerMovement.enabled || !this.player.position) {
			// Show "0" or "Ready" when game hasn't started
			this.content.string = "0.00";
			return;
		}

		this.content.string = this.player.position.z.toFixed(2).toString();
	}
}
