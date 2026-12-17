class Base {
  load(): void {}
}

export class Child extends Base {
  async load(): Promise<void> {}

  <template>child</template>
}
